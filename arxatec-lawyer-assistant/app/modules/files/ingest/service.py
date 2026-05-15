import asyncio
from typing import Any

from langchain_core.documents import Document
from pydantic import BaseModel, Field

from app.infrastructure.ai.usage import to_billable_usage
from app.infrastructure.aws.s3 import download_file_bytes
from app.modules.entity.detect_ingest.repository import sync_entities_to_arxatec_service
from app.modules.entity.detect_ingest.schemas import (
    DetectEntitiesIngestRequest,
    Entity,
    PageText,
)
from app.modules.entity.detect_ingest.service import get_detect_ingest_service
from app.modules.timeline.detect_ingest.repository import sync_timeline_to_arxatec_service
from app.modules.timeline.detect_ingest.schemas import (
    DetectTimelineIngestRequest,
    TimelineEvent,
)
from app.modules.timeline.detect_ingest.service import get_detect_timeline_ingest_service
from app.storage.files.v1.model import FilesModel
from app.utils.chunking.service import dynamic_chunk_text
from app.utils.ingest_cleaning.service import (
    EntitySyncPayload,
    ExtractedPage,
    TimelineEventSyncPayload,
    clean_alias,
    dedupe_entities,
    dedupe_events,
    drop_repeated_boilerplate,
    normalize_ws,
)
from app.utils.shared.schemas.ai_usage import BillableAIUsage
from app.utils.text_extraction.service import extract_pages_from_bytes
from app.utils.text_parser.service import clean_text

from .repository import add_files
from .schemas import IngestRequest, IngestResponse


MIN_TEXT_LENGTH_PER_PAGE = 10
MAX_NON_PRINTABLE_RATIO = 0.05


class IngestStepResult(BaseModel):
    sync_ok: bool
    usage: list[BillableAIUsage] = Field(default_factory=list)


def _looks_binary_text(text: str) -> bool:
    if not text:
        return False

    if text.startswith("PK\x03\x04"):
        return True

    sample = text[:1000]
    if not sample:
        return False

    non_printable = sum(
        1 for ch in sample if ord(ch) < 32 and ch not in "\n\r\t"
    )

    return non_printable / len(sample) > MAX_NON_PRINTABLE_RATIO


def _has_meaningful_pages(cleaned_pages: list[PageText]) -> bool:
    return any(
        len((page.text or "").strip()) >= MIN_TEXT_LENGTH_PER_PAGE
        and not _looks_binary_text(page.text or "")
        for page in cleaned_pages
    )


def _build_empty_ingest_response(
    req: IngestRequest,
    warnings: list[str],
    *,
    entities_sync_ok: bool | None = None,
    timeline_sync_ok: bool | None = None,
) -> IngestResponse:
    default_sync_ok = not bool(req.case_id)

    return IngestResponse(
        ids=[],
        count=0,
        entities_sync_ok=default_sync_ok if entities_sync_ok is None else entities_sync_ok,
        timeline_sync_ok=default_sync_ok if timeline_sync_ok is None else timeline_sync_ok,
        warnings=warnings,
        usage=[],
    )


def _build_documents(
    req: IngestRequest,
    cleaned_pages: list[PageText],
) -> list[Document]:
    documents: list[Document] = []
    chunk_index = 0

    for clean_page in cleaned_pages:
        for chunk in dynamic_chunk_text(clean_page.text):
            chunk_text = chunk.strip()

            if not chunk_text:
                continue

            file_model = FilesModel(
                case_id=req.case_id,
                workspace_id=req.workspace_id,
                file_id=req.file_id,
                folder_id=req.folder_id,
                file_name=req.file_name,
                chunk_index=chunk_index,
                mime_type=req.mime_type,
                page=clean_page.page,
            )

            documents.append(
                Document(
                    page_content=chunk_text,
                    metadata=file_model.model_dump(),
                )
            )

            chunk_index += 1

    return documents


async def _extract_cleaned_pages(
    req: IngestRequest,
    data: bytes,
    warnings: list[str],
) -> list[PageText] | None:
    try:
        raw_pages_obj = await asyncio.to_thread(
            extract_pages_from_bytes,
            data=data,
            filename=req.file_key,
        )
    except Exception as error:
        warnings.append(f"text_extraction_failed:{type(error).__name__}")
        return None

    extracted_pages = [ExtractedPage.model_validate(page) for page in raw_pages_obj]

    cleaned_pages: list[PageText] = []

    for page in extracted_pages:
        text = clean_text(page.text or "").strip()

        if not text:
            continue

        if _looks_binary_text(text):
            continue

        cleaned_pages.append(PageText(page=page.page, text=text))

    return drop_repeated_boilerplate(
        cleaned_pages,
        lambda page, text: PageText(page=page, text=text),
    )


async def get_ingest_service(req: IngestRequest) -> IngestResponse:
    warnings: list[str] = []
    usage: list[BillableAIUsage] = []

    data = await asyncio.to_thread(download_file_bytes, req.file_key)

    cleaned_pages = await _extract_cleaned_pages(req, data, warnings)

    if cleaned_pages is None:
        return _build_empty_ingest_response(
            req,
            warnings,
            entities_sync_ok=not bool(req.case_id),
            timeline_sync_ok=not bool(req.case_id),
        )

    if not _has_meaningful_pages(cleaned_pages):
        warnings.append("no_meaningful_text_extracted")
        return _build_empty_ingest_response(req, warnings)

    entities_result = await detect_and_sync_entities(req, cleaned_pages, warnings)
    timeline_result = await detect_and_sync_timeline(req, cleaned_pages, warnings)

    usage.extend(entities_result.usage)
    usage.extend(timeline_result.usage)

    documents = _build_documents(req, cleaned_pages)

    if not documents:
        warnings.append("no_documents_to_index")

        return IngestResponse(
            ids=[],
            count=0,
            entities_sync_ok=entities_result.sync_ok,
            timeline_sync_ok=timeline_result.sync_ok,
            warnings=warnings,
            usage=usage,
        )

    add_files_result = await asyncio.to_thread(add_files, documents)

    embedding_usage = to_billable_usage(
        action="embedding",
        usage=add_files_result.usage,
    )

    if embedding_usage is not None:
        usage.append(embedding_usage)

    return IngestResponse(
        ids=add_files_result.ids,
        count=len(add_files_result.ids),
        entities_sync_ok=entities_result.sync_ok,
        timeline_sync_ok=timeline_result.sync_ok,
        warnings=warnings,
        usage=usage,
    )


async def detect_and_sync_entities(
    req: IngestRequest,
    cleaned_pages: list[PageText],
    warnings: list[str],
) -> IngestStepResult:
    if not req.case_id or not cleaned_pages:
        return IngestStepResult(sync_ok=True)

    usage_items: list[BillableAIUsage] = []

    try:
        detect_req = DetectEntitiesIngestRequest(
            workspace_id=req.workspace_id,
            case_id=req.case_id,
            file_id=req.file_id,
            file_name=req.file_name,
            mime_type=req.mime_type,
            pages=cleaned_pages,
            hint="Identify parties and their roles",
        )

        res = await get_detect_ingest_service(detect_req)

        billable_usage = to_billable_usage(
            action="entities",
            usage=res.usage,
        )

        if billable_usage is not None:
            usage_items.append(billable_usage)

    except Exception as error:
        warnings.append(f"entities_detection_failed:{type(error).__name__}")
        return IngestStepResult(sync_ok=False, usage=usage_items)

    try:
        mapped = _map_entities_for_sync(req.file_id, res.entities or [])

        if not mapped:
            return IngestStepResult(sync_ok=True, usage=usage_items)

        await sync_entities_to_arxatec_service(
            case_id=req.case_id,
            file_id=req.file_id,
            entities=mapped,
        )

        return IngestStepResult(sync_ok=True, usage=usage_items)

    except Exception as error:
        warnings.append(f"entities_sync_failed:{type(error).__name__}")
        return IngestStepResult(sync_ok=False, usage=usage_items)


def _map_entities_for_sync(
    file_id: str,
    entities: list[Entity],
) -> list[EntitySyncPayload]:
    mapped: list[EntitySyncPayload] = []

    for entity in entities:
        name = normalize_ws(entity.name or "")
        description = normalize_ws(entity.description or "")

        if not name or not description:
            continue

        rol = normalize_ws(str(entity.rol)) if entity.rol else "OTRO"
        alias = clean_alias(entity.alias, name)

        page = getattr(entity, "page", None)
        page_ok = isinstance(page, int) and page >= 1

        mapped.append(
            {
                "name": name,
                "description": description,
                "alias": alias,
                "rol": rol,
                "reference_file_ids": [file_id] if page_ok else [],
                "reference_pages": [int(page)] if page_ok else [],
            }
        )

    return dedupe_entities(mapped)


async def detect_and_sync_timeline(
    req: IngestRequest,
    cleaned_pages: list[PageText],
    warnings: list[str],
) -> IngestStepResult:
    if not req.case_id or not cleaned_pages:
        return IngestStepResult(sync_ok=True)

    usage_items: list[BillableAIUsage] = []

    try:
        timeline_req = DetectTimelineIngestRequest(
            workspace_id=req.workspace_id,
            case_id=req.case_id,
            file_id=req.file_id,
            file_name=req.file_name,
            mime_type=req.mime_type,
            pages=cleaned_pages,
            hint="Identify events and their participants",
        )

        t_res = await get_detect_timeline_ingest_service(timeline_req)

        billable_usage = to_billable_usage(
            action="timeline",
            usage=getattr(t_res, "usage", None),
        )

        if billable_usage is not None:
            usage_items.append(billable_usage)

    except Exception as error:
        warnings.append(f"timeline_detection_failed:{type(error).__name__}")
        return IngestStepResult(sync_ok=False, usage=usage_items)

    try:
        mapped = _map_timeline_events_for_sync(t_res.events or [])

        if not mapped:
            return IngestStepResult(sync_ok=True, usage=usage_items)

        await sync_timeline_to_arxatec_service(
            case_id=req.case_id,
            workspace_id=req.workspace_id,
            file_id=req.file_id,
            events=mapped,
        )

        return IngestStepResult(sync_ok=True, usage=usage_items)

    except Exception as error:
        warnings.append(f"timeline_sync_failed:{type(error).__name__}")
        return IngestStepResult(sync_ok=False, usage=usage_items)


def _map_timeline_events_for_sync(
    events: list[TimelineEvent],
) -> list[TimelineEventSyncPayload]:
    mapped: list[TimelineEventSyncPayload] = []

    for event in events:
        title = normalize_ws(event.title or "")
        description = normalize_ws(event.description or "")

        if not title or not description:
            continue

        participants = [
            normalize_ws(participant)
            for participant in (event.participants or [])
            if normalize_ws(participant)
        ]

        payload: TimelineEventSyncPayload = {
            "date_iso": event.date_iso,
            "precision": event.precision.value if event.precision is not None else "unknown",
            "title": title,
            "description": description,
            "participants": participants,
            "page": event.page,
            "evidence": normalize_ws(event.evidence or "") or None,
        }

        fingerprint = normalize_ws(event.fingerprint or "") or None

        if fingerprint is not None:
            payload["fingerprint"] = fingerprint

        mapped.append(payload)

    return dedupe_events(mapped)
import time
import uuid

from loguru import logger

from app.config.env import env
from app.infrastructure.aws.s3 import upload_file_bytes
from app.storage.legal_documents.lightrag.client import get_lightrag_client
from app.storage.legal_documents.lightrag.metadata import LegalDocumentMetadata
from app.utils.text_extraction.service import extract_pages_from_bytes

from .repository import save_document_to_postgres
from .schemas import (
    IngestResponse,
    LegalDocumentsIngestMetadata,
    LegalDocumentsIngestRequest,
)

CONTENT_TYPE_BY_EXT = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


async def get_ingest_service(
    data: bytes,
    filename: str,
    metadata: LegalDocumentsIngestRequest,
) -> IngestResponse:
    document_id = str(uuid.uuid4())
    raw_pages = extract_pages_from_bytes(data=data, filename=filename)
    body_parts: list[str] = []
    pages_with_text = 0
    for raw_page in raw_pages:
        text = (raw_page.get("text") or "").strip()
        if not text:
            continue
        pages_with_text += 1
        page_num = raw_page.get("page") or 1
        body_parts.append(f"[PAGE {page_num}]\n{text}")

    if not body_parts:
        return IngestResponse(
            document_id=document_id,
            pages_with_text=0,
            track_id=None,
        )

    key: str | None = None
    if env.aws_bucket_name:
        key = f"legal_documents/{document_id}/{filename}"
        ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
        content_type = CONTENT_TYPE_BY_EXT.get(f".{ext}")
        upload_file_bytes(key=key, data=data, content_type=content_type)

    resolved = LegalDocumentsIngestMetadata(
        **metadata.model_dump(),
        document_id=document_id,
        key=key,
    )
    doc_meta = LegalDocumentMetadata(
        document_id=document_id,
        title=metadata.title,
        jurisdiction=metadata.jurisdiction,
        legal_area=metadata.legal_area,
        subarea=metadata.subarea,
        source=metadata.source,
        status=metadata.status,
        version=metadata.version,
        effective_date=metadata.effective_date,
        language=metadata.language,
        s3_key=key,
        keywords=metadata.keywords,
        references=metadata.references,
        created_at=metadata.created_at,
        updated_at=metadata.updated_at,
    )
    full_text = f"{doc_meta.to_header()}\n\n---\n\n" + "\n\n".join(body_parts)

    rag = get_lightrag_client()
    await rag.initialize_storages()

    logger.info(
        "LightRAG ingest START | document_id={} filename={} pages={}",
        document_id,
        filename,
        pages_with_text,
    )
    t0 = time.perf_counter()
    track_id = await rag.ainsert(
        full_text,
        ids=document_id,
        file_paths=filename,
    )
    elapsed = time.perf_counter() - t0
    logger.info(
        "LightRAG ingest DONE | document_id={} track_id={} elapsed={:.2f}s",
        document_id,
        track_id,
        elapsed,
    )

    save_document_to_postgres(resolved)
    return IngestResponse(
        document_id=document_id,
        track_id=track_id,
        pages_with_text=pages_with_text,
    )

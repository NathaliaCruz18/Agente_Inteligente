from langchain_core.output_parsers import PydanticOutputParser
from loguru import logger

from app.infrastructure.ai.usage import extract_chat_usage
from app.infrastructure.llm.factory import get_llm_client
from app.utils.entity.helpers import ai_content_to_str
from app.utils.timeline.helpers import build_fingerprint, dedup_events
from app.utils.timeline.service import (
    build_documents_text_from_pages,
    build_timeline_prompt,
)

from .schemas import (
    DetectTimelineIngestRequest,
    DetectTimelineIngestResponse,
    DetectTimelineLLMResponse,
    TimelineEvent,
)


async def get_detect_timeline_ingest_service(
    req: DetectTimelineIngestRequest,
) -> DetectTimelineIngestResponse:
    pages = [(p.page, p.text) for p in req.pages if p.text.strip()]
    if not pages:
        return DetectTimelineIngestResponse(
            events=[],
            message="No hay texto limpio para procesar.",
            usage=None,
        )

    documents_text = build_documents_text_from_pages(
        file_name=req.file_name,
        mime_type=req.mime_type,
        pages=pages,
        max_pages=req.max_pages,
    )

    parser = PydanticOutputParser(pydantic_object=DetectTimelineLLMResponse)
    prompt = build_timeline_prompt(parser)

    llm_client = get_llm_client(
        model=req.model,
        provider=req.provider,
        max_tokens=req.llm_max_tokens,
    )
    model = llm_client.model

    try:
        prompt_value = prompt.format_prompt(
            documents_text=documents_text,
            max_events=req.max_events,
            hint=req.hint or "",
        )

        ai_msg = await model.ainvoke(prompt_value.to_string())

    except Exception:
        logger.exception(
            "Error llamando LLM para detectar timeline desde ingest "
            "(file_id={}, case_id={})",
            req.file_id,
            req.case_id,
        )
        raise

    usage = extract_chat_usage(
        ai_msg,
        provider=req.provider,
        model=req.model,
    )

    try:
        raw = ai_content_to_str(ai_msg.content)
        parsed = parser.parse(raw)

        if not isinstance(parsed, DetectTimelineLLMResponse):
            parsed = DetectTimelineLLMResponse(**parsed)

        cleaned: list[TimelineEvent] = []
        for ev in parsed.events:
            date_iso = ev.date_iso or None
            title = (ev.title or "").strip()
            description = (ev.description or "").strip()
            participants = [p.strip() for p in (ev.participants or []) if p.strip()]

            if not title or not description:
                continue

            fingerprint = build_fingerprint(date_iso, title, description)

            cleaned.append(
                TimelineEvent(
                    date_iso=date_iso,
                    precision=ev.precision,
                    title=title,
                    description=description,
                    participants=participants,
                    page=ev.page,
                    evidence=(ev.evidence or None),
                    fingerprint=fingerprint,
                )
            )

        cleaned = dedup_events(cleaned)

        if not cleaned:
            return DetectTimelineIngestResponse(
                events=[],
                message="No se encontraron eventos con evidencia suficiente.",
                usage=usage,
            )

        return DetectTimelineIngestResponse(
            events=cleaned,
            message=parsed.message,
            usage=usage,
        )

    except Exception:
        logger.exception(
            "Error procesando respuesta LLM de timeline desde ingest "
            "(file_id={}, case_id={})",
            req.file_id,
            req.case_id,
        )

        return DetectTimelineIngestResponse(
            events=[],
            message="No se pudo interpretar la respuesta del modelo para timeline.",
            usage=usage,
        )
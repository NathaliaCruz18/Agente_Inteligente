from langchain_core.output_parsers import PydanticOutputParser
from loguru import logger

from app.infrastructure.ai.usage import extract_chat_usage
from app.infrastructure.llm.factory import get_llm_client
from app.utils.entity.helpers import (
    ai_content_to_str,
    clean_response,
    dedup_merge_response,
)
from app.utils.entity.service import (
    build_documents_text_from_pages,
    build_entities_prompt,
)

from .schemas import (
    DetectEntitiesIngestRequest,
    DetectEntitiesIngestResponse,
    DetectEntitiesLLMResponse,
    Entity,
    EntityRole,
)


async def get_detect_ingest_service(
    req: DetectEntitiesIngestRequest,
) -> DetectEntitiesIngestResponse:
    pages = [(p.page, p.text) for p in req.pages if p.text.strip()]
    if not pages:
        return DetectEntitiesIngestResponse(
            entities=[],
            message="No hay texto limpio para procesar.",
            usage=None,
        )

    documents_text = build_documents_text_from_pages(
        file_name=req.file_name,
        mime_type=req.mime_type,
        pages=pages,
        max_pages=req.max_pages,
    )

    parser = PydanticOutputParser(pydantic_object=DetectEntitiesLLMResponse)
    prompt = build_entities_prompt(parser)

    llm_client = get_llm_client(
        model=req.model,
        provider=req.provider,
        max_tokens=req.llm_max_tokens,
    )
    model = llm_client.model

    try:
        prompt_value = prompt.format_prompt(
            documents_text=documents_text,
            max_entities=req.max_entities,
            hint=req.hint or "",
        )

        ai_msg = await model.ainvoke(prompt_value.to_string())

    except Exception:
        logger.exception(
            "Error llamando LLM para detectar entidades desde ingest "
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

        if not isinstance(parsed, DetectEntitiesLLMResponse):
            parsed = DetectEntitiesLLMResponse(**parsed)

        response = DetectEntitiesIngestResponse(
            entities=parsed.entities,
            message=parsed.message,
            usage=usage,
        )

        response = clean_response(
            response,
            entity_cls=Entity,
            role_enum=EntityRole,
        )

        response = dedup_merge_response(response)
        response.usage = usage

        if not response.entities:
            return DetectEntitiesIngestResponse(
                entities=[],
                message="No se encontraron entidades con evidencia suficiente.",
                usage=usage,
            )

        return DetectEntitiesIngestResponse(
            entities=response.entities,
            message=response.message,
            usage=usage,
        )

    except Exception:
        logger.exception(
            "Error procesando respuesta LLM de entidades desde ingest "
            "(file_id={}, case_id={})",
            req.file_id,
            req.case_id,
        )

        return DetectEntitiesIngestResponse(
            entities=[],
            message="No se pudo interpretar la respuesta del modelo para entidades.",
            usage=usage,
        )
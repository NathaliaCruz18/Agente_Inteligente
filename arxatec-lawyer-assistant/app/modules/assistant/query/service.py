from collections.abc import AsyncGenerator
from typing import Any

from fastapi.responses import StreamingResponse
from loguru import logger

from app.infrastructure.llm.factory import get_llm_client
from app.utils.see.service import sse_event, sse_named_event
from app.utils.shared.schemas.ai_usage import BillableAIUsage

from .repository import (
    search_file_by_case,
    search_file_messages_by_case,
    search_legal_documents_with_references,
    search_messages_by_case,
)
from .schemas import QueryRequest
from .utils import (
    build_answer_prompt,
    build_system_prompt,
    format_document,
    format_file_message,
    format_message,
)


def _usage_to_sse_payload(usage: BillableAIUsage) -> dict[str, Any]:
    return {
        "action": usage.action,
        "provider": usage.provider,
        "model": usage.model,
        "input_tokens": usage.input_tokens,
        "output_tokens": usage.output_tokens,
        "total_tokens": usage.total_tokens,
    }


def _chat_usage_to_sse_payload(event: dict[str, Any]) -> dict[str, Any]:
    input_tokens = int(event.get("input_tokens", 0) or 0)
    output_tokens = int(event.get("output_tokens", 0) or 0)
    total_tokens = int(event.get("total_tokens", 0) or (input_tokens + output_tokens))

    return {
        "action": "chat",
        "provider": event.get("provider"),
        "model": event.get("model"),
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "total_tokens": total_tokens,
    }


async def get_query_service(req: QueryRequest) -> StreamingResponse:
    async def event_generator() -> AsyncGenerator[str, None]:
        legal_document_references: list[dict[str, str | None]] = []

        try:
            yield sse_event("Pensando...", event="status")

            logger.info(
                "Preparando contexto para consulta del asistente | conversation_id={} workspace_id={} case_id={}",
                req.conversation_id,
                req.workspace_id,
                req.case_id,
            )

            documents_text = retrieve_documents(req) if req.case_id else ""
            messages_text = retrieve_messages(req)
            file_messages_text = retrieve_file_messages(req)

            yield sse_event("Buscando referencias legales...", event="status")

            (
                legal_documents_text,
                legal_document_references,
                legal_search_usages,
            ) = await search_legal_documents_with_references(req.question)

            if not legal_search_usages:
                logger.info(
                    "La búsqueda legal no reportó uso billable | conversation_id={} workspace_id={}",
                    req.conversation_id,
                    req.workspace_id,
                )

            for usage in legal_search_usages:
                usage_payload = _usage_to_sse_payload(usage)

                logger.info(
                    "Uso de IA legal emitido al backend | accion={} proveedor={} modelo={} input_tokens={} output_tokens={} total_tokens={} conversation_id={} workspace_id={}",
                    usage_payload["action"],
                    usage_payload["provider"],
                    usage_payload["model"],
                    usage_payload["input_tokens"],
                    usage_payload["output_tokens"],
                    usage_payload["total_tokens"],
                    req.conversation_id,
                    req.workspace_id,
                )

                yield sse_named_event("usage", usage_payload)

            prompt_question = build_answer_prompt(
                req,
                documents_text,
                messages_text,
                file_messages_text,
                legal_documents_text,
            )

            system_prompt = build_system_prompt()

            yield sse_event("Generando respuesta...", event="status")

            llm_client = get_llm_client(
                model=req.model,
                provider=req.provider,
                max_tokens=1000,
            )

            logger.info(
                "Consulta principal del asistente iniciada | proveedor={} modelo={} conversation_id={} workspace_id={}",
                req.provider,
                req.model,
                req.conversation_id,
                req.workspace_id,
            )

            async for event in llm_client.generate_stream(
                prompt_question,
                system_prompt,
            ):
                if isinstance(event, dict):
                    event_type = event.get("type")

                    if event_type == "token":
                        content = str(event.get("content", ""))

                        if content:
                            yield sse_event(content)

                        continue

                    if event_type == "usage":
                        usage_payload = _chat_usage_to_sse_payload(event)

                        logger.info(
                            "Uso de IA del chat emitido al backend | accion=chat proveedor={} modelo={} input_tokens={} output_tokens={} total_tokens={} conversation_id={} workspace_id={}",
                            usage_payload["provider"],
                            usage_payload["model"],
                            usage_payload["input_tokens"],
                            usage_payload["output_tokens"],
                            usage_payload["total_tokens"],
                            req.conversation_id,
                            req.workspace_id,
                        )

                        yield sse_named_event("usage", usage_payload)

                        continue

                    continue

                chunk = str(event)

                if chunk:
                    yield sse_event(chunk)

            yield sse_named_event(
                "search_legal_documents",
                {
                    "reference_count": len(legal_document_references),
                    "references": legal_document_references,
                },
            )

            yield sse_named_event("done", "[DONE]")

        except Exception:
            logger.exception(
                "Error durante consulta del asistente | conversation_id={} workspace_id={} case_id={}",
                req.conversation_id,
                req.workspace_id,
                req.case_id,
            )

            yield sse_event(
                "Ocurrió un error al procesar la consulta del asistente.",
                event="error",
            )

            yield sse_named_event("done", "[DONE]")

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


def retrieve_documents(req: QueryRequest) -> str:
    if not req.case_id:
        return ""

    documents = search_file_by_case(
        query=req.question,
        workspace_id=req.workspace_id,
        case_id=req.case_id,
    )

    documents_text = ""

    for doc in documents:
        documents_text += format_document(doc) + "\n"

    return documents_text


def retrieve_messages(req: QueryRequest) -> str:
    messages = search_messages_by_case(
        query=req.question,
        conversation_id=req.conversation_id,
        workspace_id=req.workspace_id,
    )

    messages_text = ""

    for message in messages:
        messages_text += format_message(message) + "\n"

    return messages_text


def retrieve_file_messages(req: QueryRequest) -> str:
    file_messages = search_file_messages_by_case(
        query=req.question,
        conversation_id=req.conversation_id,
        workspace_id=req.workspace_id,
    )

    file_messages_text = ""

    for file_message in file_messages:
        file_messages_text += format_file_message(file_message) + "\n"

    return file_messages_text
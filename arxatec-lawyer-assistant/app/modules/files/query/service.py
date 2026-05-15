from collections.abc import AsyncGenerator

from fastapi.responses import StreamingResponse

from app.constants.llm import DEEPSEEK_REASONER
from app.infrastructure.llm.factory import get_llm_client

from .repository import search_file_by_id
from .schemas import QueryRequest
from app.utils.see.service import sse_event
from .utils import build_answer_prompt, build_system_prompt, format_document


async def get_query_service(req: QueryRequest) -> StreamingResponse:
    documents_text = retrieve_documents(req)
    prompt_question = build_answer_prompt(req.question, documents_text)
    system_prompt = build_system_prompt()

    async def event_generator() -> AsyncGenerator[str, None]:
        yield sse_event("Pensando...", event="status")

        async for token in get_llm_client(
            model=DEEPSEEK_REASONER,
            max_tokens=10000,
        ).generate_stream(
            prompt_question,
            system_prompt,
        ):
            yield sse_event(token)

        yield sse_event("[DONE]", event="done")

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


def retrieve_documents(req: QueryRequest) -> str:
    documents = search_file_by_id(
        query=req.question,
        file_id=req.file_id,
        workspace_id=req.workspace_id,
    )

    documents_text = ""
    for doc in documents:
        documents_text += format_document(doc) + "\n"

    return documents_text

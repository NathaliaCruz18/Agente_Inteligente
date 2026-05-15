from collections.abc import AsyncIterator

from lightrag import QueryParam

from app.storage.legal_documents.lightrag.client import get_lightrag_client

from .schemas import LegalQueryRequest, LegalQueryResponse


async def get_legal_query_service(req: LegalQueryRequest) -> LegalQueryResponse:
    rag = get_lightrag_client()
    await rag.initialize_storages()
    raw = await rag.aquery(
        req.question,
        param=QueryParam(mode=req.mode, stream=False, enable_rerank=False),
    )
    if isinstance(raw, AsyncIterator):
        parts: list[str] = []
        async for chunk in raw:
            parts.append(str(chunk))
        text = "".join(parts)
    else:
        text = str(raw)
    return LegalQueryResponse(answer=text)

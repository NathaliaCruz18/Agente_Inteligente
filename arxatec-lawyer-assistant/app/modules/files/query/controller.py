from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from .schemas import QueryRequest
from .service import get_query_service

router = APIRouter()


@router.post(
    "/query",
    summary="Query a file",
    description=(
        "Ask a natural-language question about a specific file. "
        "The response is returned as a **stream** (Server-Sent Events). "
        "The file must have been ingested previously via the file ingest endpoint."
    ),
    response_description="Text stream with the answer (streaming).",
    tags=["files"],
)
async def query(req: QueryRequest) -> StreamingResponse:
    res = await get_query_service(req)
    return res

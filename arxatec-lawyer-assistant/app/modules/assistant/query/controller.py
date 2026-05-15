from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from .schemas import QueryRequest
from .service import get_query_service

router = APIRouter()


@router.post(
    "/query",
    summary="Query the assistant",
    description=(
        "Send a natural-language question to the legal assistant. "
        "The response is returned as a **stream** (Server-Sent Events). "
        "You may include optional context: case (case_id, case_detail), lawyer, "
        "client, tasks, notes, and events for more accurate answers."
    ),
    response_description="Text stream with the assistant's response (streaming).",
    tags=["assistant"],
)
async def query(req: QueryRequest) -> StreamingResponse:
    res = await get_query_service(req)
    return res

from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import RemoveRequest
from .service import get_remove_service

router = APIRouter()


@router.delete(
    "/",
    summary="Remove a file message from the vector store",
    description=(
        "Remove from the vector database all chunks associated with a file message identified by file_id. "
        "Optionally scope by conversation_id for safety. "
        "The client receives the standard HTTP response: status, message, description, timestamp, "
        "and data (deleted_ids, deleted_count)."
    ),
    response_description="Standard HTTP response with data (deleted_ids, deleted_count).",
    tags=["file_messages"],
)
def remove(req: RemoveRequest) -> JSONResponse:
    res = get_remove_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="File message removed from vector store successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

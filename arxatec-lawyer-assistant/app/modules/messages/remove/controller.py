from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import RemoveRequest
from .service import get_remove_service

router = APIRouter()


@router.delete(
    "/",
    summary="Remove a message from the vector store",
    description=(
        "Remove all vector chunks associated with a message by its message_id. "
        "Use this when a message is deleted from the conversation so that the assistant "
        "no longer retrieves it. The client receives the standard HTTP response "
        "(see app.utils.build_http_response.helpers): status, message, description, "
        "timestamp, optional path, and data (deleted_ids, deleted_count)."
    ),
    response_description="Standard HTTP response with data (deleted_ids, deleted_count).",
    tags=["messages"],
)
def remove(req: RemoveRequest) -> JSONResponse:
    res = get_remove_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Message removed from vector store successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

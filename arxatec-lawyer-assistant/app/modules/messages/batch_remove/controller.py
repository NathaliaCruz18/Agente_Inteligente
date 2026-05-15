from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import BatchRemoveRequest
from .service import get_batch_remove_service

router = APIRouter()


@router.delete(
    "/batch",
    summary="Remove all messages of a conversation from the vector store",
    description=(
        "Remove all vector points whose metadata.conversation_id matches the given id. "
        "Use this when a conversation is deleted so that the assistant no longer "
        "retrieves any of its messages. The client receives the standard HTTP response "
        "(see app.utils.build_http_response.helpers): status, message, description, "
        "timestamp, optional path, and data (deleted_ids, deleted_count)."
    ),
    response_description="Standard HTTP response with data (deleted_ids, deleted_count).",
    tags=["messages"],
)
def batch_remove(req: BatchRemoveRequest) -> JSONResponse:
    res = get_batch_remove_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="All messages of the conversation removed from vector store successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

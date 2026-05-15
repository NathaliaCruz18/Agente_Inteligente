from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import RemoveRequest
from .service import get_remove_service

router = APIRouter()


@router.delete(
    "/",
    summary="Remove file vectors from the vector store",
    description=(
        "Remove vector chunks from the files collection by metadata. "
        "workspace_id is required. Provide either file_id (delete all chunks for that file) "
        "or folder_id (delete all chunks that have that folder_id). "
        "The client receives the standard HTTP response "
        "(see app.utils.build_http_response.helpers): status, message, description, "
        "timestamp, optional path, and data (deleted_ids, deleted_count)."
    ),
    response_description="Standard HTTP response with data (deleted_ids, deleted_count).",
    tags=["files"],
)
def remove(req: RemoveRequest) -> JSONResponse:
    res = get_remove_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="File vectors removed from vector store successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

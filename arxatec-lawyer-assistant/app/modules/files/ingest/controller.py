from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import IngestRequest, IngestResponse
from .service import get_ingest_service

router = APIRouter()


@router.post(
    "/ingest",
    summary="Ingest a file",
    description=(
        "Process and ingest a document into the vector store. "
        "The file must already be uploaded (e.g. to S3); provide its key and metadata. "
        "Text is extracted, chunked, embedded, and stored for later retrieval by the assistant. "
        "The client receives the standard HTTP response (see app.utils.build_http_response.helpers): "
        "status, message, description, timestamp, optional path, and data (ids, count)."
    ),
    response_description="Standard HTTP response with data (ids, count).",
    tags=["files"],
)
async def ingest(req: IngestRequest) -> JSONResponse:
    res = await get_ingest_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="File ingested successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

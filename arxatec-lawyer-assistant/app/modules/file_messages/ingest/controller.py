from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import IngestRequest, IngestResponse
from .service import get_ingest_service

router = APIRouter()


@router.post(
    "/ingest",
    summary="Ingest a file as message content",
    description=(
        "Ingest a document from a storage URL/key (e.g. S3). "
        "The file is downloaded, text is extracted by page, cleaned, chunked, embedded and stored "
        "for retrieval by the assistant in the context of the given conversation. "
        "Supported formats: PDF, DOCX, TXT. "
        "The client receives the standard HTTP response (see app.utils.build_http_response.helpers): "
        "status, message, description, timestamp, optional path, and data (ids, count)."
    ),
    response_description="Standard HTTP response with data (ids, count).",
    tags=["file_messages"],
)
def ingest(req: IngestRequest) -> JSONResponse:
    res = get_ingest_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="File message ingested successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

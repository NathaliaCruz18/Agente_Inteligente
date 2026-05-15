from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .schemas import IngestRequest, IngestResponse
from .service import get_ingest_service
from loguru import logger

router = APIRouter()


@router.post(
    "/ingest",
    summary="Ingest a message",
    description=(
        "Store a chat/conversation message in the vector store. "
        "Messages are embedded and indexed for retrieval by the assistant when answering queries. "
        "The client receives the standard HTTP response (see app.utils.build_http_response.helpers): "
        "status, message, description, timestamp, optional path, and data (ids, count)."
    ),
    response_description="Standard HTTP response with data (ids, count).",
    tags=["messages"],
)
def ingest(req: IngestRequest) -> JSONResponse:
    logger.info(f"Ingesting message: {req.message}")
    res = get_ingest_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Message ingested successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

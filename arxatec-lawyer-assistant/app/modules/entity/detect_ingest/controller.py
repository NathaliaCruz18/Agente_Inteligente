from fastapi import APIRouter

from .schemas import DetectEntitiesIngestRequest, DetectEntitiesIngestResponse
from .service import get_detect_ingest_service

router = APIRouter()


@router.post(
    "/detect-ingest",
    summary="Detect and ingest entities",
    description=(
        "Extract legal entities (people, roles: plaintiff, defendant, judge, lawyer, etc.) from document pages using an LLM. "
        "Sends page text and optional hint; returns entities with name, description, aliases, and role. "
        "Supports DeepSeek or Groq as provider."
    ),
    response_description="Detected entities, optional message, and token usage.",
    tags=["entity"],
)
async def detect_ingest(
    req: DetectEntitiesIngestRequest,
) -> DetectEntitiesIngestResponse:
    return await get_detect_ingest_service(req)

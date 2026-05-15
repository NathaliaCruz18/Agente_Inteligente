from fastapi import APIRouter

from .schemas import DetectTimelineIngestRequest, DetectTimelineIngestResponse
from .service import get_detect_timeline_ingest_service

router = APIRouter()


@router.post(
    "/detect-ingest",
    summary="Detect and ingest timeline events",
    description=(
        "Extract timeline events (dates, appointments, deadlines) from document pages using an LLM. "
        "Sends page text and optional hint; returns structured events with date, title, description, "
        "participants, and evidence. Supports DeepSeek or Groq as provider."
    ),
    response_description="Detected events, optional message, and token usage.",
    tags=["timeline"],
)
async def detect_timeline_ingest(
    req: DetectTimelineIngestRequest,
) -> DetectTimelineIngestResponse:
    return await get_detect_timeline_ingest_service(req)

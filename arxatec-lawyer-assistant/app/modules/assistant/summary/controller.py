from fastapi import APIRouter

from .schemas import SummaryRequest, SummaryResponse
from .service import get_summary_service

router = APIRouter()


@router.post(
    "/summary",
    summary="Generate legal executive summary by case",
    description=(
        "Build an executive legal summary from the files vector store. "
        "Applies a bulk filter by workspace_id and case_id, extracts relevant facts, "
        "and generates an actionable summary for the lawyer."
    ),
    response_description="Executive legal summary, total chunks, and important chunks.",
    tags=["assistant"],
)
async def summary(req: SummaryRequest) -> SummaryResponse:
    return await get_summary_service(req)

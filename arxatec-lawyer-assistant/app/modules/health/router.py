from fastapi import APIRouter

router = APIRouter()


@router.get(
    "/health",
    summary="Health check",
    description="Returns the service status. Use for liveness/readiness probes.",
    response_description="Status object with `status: ok` when the service is healthy.",
    tags=["health"],
)
def health() -> dict[str, str]:
    return {"status": "ok"}

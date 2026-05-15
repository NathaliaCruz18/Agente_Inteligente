from fastapi import APIRouter

from app.modules.timeline.detect_ingest.controller import (
    router as detect_timeline_ingest_router,
)

router = APIRouter(prefix="/timeline", tags=["timeline"])
router.include_router(detect_timeline_ingest_router)

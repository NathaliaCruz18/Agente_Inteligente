from fastapi import APIRouter

from app.modules.entity.detect_ingest.controller import router as detect_ingest_router

router = APIRouter(prefix="/entity", tags=["entity"])
router.include_router(detect_ingest_router)

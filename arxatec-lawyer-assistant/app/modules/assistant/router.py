from fastapi import APIRouter

from app.modules.assistant.query.controller import router as query_router
from app.modules.assistant.summary.controller import router as summary_router

router = APIRouter(prefix="/assistant", tags=["assistant"])
router.include_router(query_router)
router.include_router(summary_router)
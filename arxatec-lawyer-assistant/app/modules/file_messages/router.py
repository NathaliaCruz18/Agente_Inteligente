from fastapi import APIRouter

from .batch_remove.controller import router as batch_remove_router
from .ingest.controller import router as ingest_router
from .remove.controller import router as remove_router

router = APIRouter(prefix="/file-messages", tags=["file_messages"])
router.include_router(ingest_router)
router.include_router(remove_router)
router.include_router(batch_remove_router)

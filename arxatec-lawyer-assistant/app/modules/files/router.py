from fastapi import APIRouter

from .ingest.controller import router as ingest_router
from .query.controller import router as query_router
from .remove.controller import router as remove_router

router = APIRouter(prefix="/files", tags=["files"])
router.include_router(ingest_router)
router.include_router(query_router)
router.include_router(remove_router)

from fastapi import APIRouter

from .ingest.controller import router as ingest_router
from .list.controller import router as list_router
from .query.controller import router as query_router
from .get.controller import router as get_router


router = APIRouter(prefix="/legal-documents", tags=["legal_documents"])
router.include_router(list_router)
router.include_router(get_router)
router.include_router(ingest_router)
router.include_router(query_router)

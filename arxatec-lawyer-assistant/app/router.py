from fastapi import APIRouter

from app.modules.assistant.router import router as assistant_router
from app.modules.entity.router import router as entity_router
from app.modules.file_messages.router import router as file_messages_router
from app.modules.files.router import router as files_router
from app.modules.health.router import router as health_router
from app.modules.messages.router import router as messages_router
from app.modules.legal_documents.router import router as legal_documents_router
from app.modules.timeline.router import router as timeline_router
from app.modules.users.router import router as users_router

router = APIRouter()

router.include_router(health_router)
router.include_router(legal_documents_router)
router.include_router(assistant_router)
router.include_router(messages_router)
router.include_router(file_messages_router)
router.include_router(files_router)
router.include_router(entity_router)
router.include_router(timeline_router)
router.include_router(users_router)

from fastapi import APIRouter

from .create.controller import router as create_router
from .login.controller import router as login_router

router = APIRouter(prefix="/users", tags=["users"])
router.include_router(login_router)
router.include_router(create_router)

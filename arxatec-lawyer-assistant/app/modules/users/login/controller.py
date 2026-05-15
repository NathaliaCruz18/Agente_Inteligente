from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from app.utils.build_http_response.helpers import build_http_response

from .repository import get_user_by_username
from .schemas import LoginRequest, LoginResponse
from .service import create_access_token, verify_password

router = APIRouter()


@router.post(
    "/login",
    summary="User login",
    description="Authenticate with username and password to receive a JWT access token.",
    response_description="JWT access token.",
    tags=["users"],
)
async def login(body: LoginRequest) -> JSONResponse:
    user = get_user_by_username(body.username)
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario desactivado")

    token = create_access_token(subject=user.username)
    data = LoginResponse(access_token=token)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Login exitoso",
            data=data.model_dump(),
        ),
        status_code=200,
    )

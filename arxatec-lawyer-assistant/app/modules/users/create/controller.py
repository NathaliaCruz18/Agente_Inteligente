from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException
from fastapi.responses import JSONResponse

from app.config.env import env
from app.utils.build_http_response.helpers import build_http_response

from .schemas import CreateUserRequest
from .service import create_user_service

router = APIRouter()


@router.post(
    "/register",
    summary="Create a new user",
    description=(
        "Create a new user account. Requires the admin secret "
        "in the `x-admin-secret` header for authorization."
    ),
    response_description="Created user data.",
    tags=["users"],
)
async def create(
    body: CreateUserRequest,
    x_admin_secret: str = Header(
        ..., description="Admin secret to authorize user creation"
    ),
) -> JSONResponse:
    if x_admin_secret != env.admin_secret.get_secret_value():
        raise HTTPException(status_code=403, detail="Admin secret inválido")

    data = create_user_service(body)
    return JSONResponse(
        content=build_http_response(
            status=201,
            description="Usuario creado exitosamente",
            data=data.model_dump(),
        ),
        status_code=201,
    )

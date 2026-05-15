from __future__ import annotations

from fastapi import HTTPException

from .repository import create_user, user_exists
from .schemas import CreateUserRequest, CreateUserResponse


def create_user_service(body: CreateUserRequest) -> CreateUserResponse:
    """Validate uniqueness and persist a new user."""
    if user_exists(body.username, body.email):
        raise HTTPException(
            status_code=409,
            detail="El username o email ya está registrado",
        )

    user = create_user(
        full_name=body.full_name,
        username=body.username,
        email=body.email,
        password=body.password,
    )

    return CreateUserResponse(
        user_id=str(user.user_id),
        full_name=user.full_name,
        username=user.username,
        email=user.email,
    )

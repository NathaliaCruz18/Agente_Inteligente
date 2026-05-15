from __future__ import annotations

from pydantic import BaseModel


class LoginRequest(BaseModel):
    """Credentials for user login."""

    username: str
    password: str


class LoginResponse(BaseModel):
    """JWT token returned after successful login."""

    access_token: str
    token_type: str = "bearer"

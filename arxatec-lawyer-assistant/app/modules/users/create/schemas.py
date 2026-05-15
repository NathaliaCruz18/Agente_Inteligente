from __future__ import annotations

from pydantic import BaseModel, EmailStr


class CreateUserRequest(BaseModel):
    """Payload to create a new user."""

    full_name: str
    username: str
    email: EmailStr
    password: str


class CreateUserResponse(BaseModel):
    """Data returned after creating a user."""

    user_id: str
    full_name: str
    username: str
    email: str

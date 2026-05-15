from __future__ import annotations

import uuid
from datetime import datetime, timezone

from app.config.database import get_session
from app.db.models import User
from app.modules.users.login.service import hash_password


def create_user(
    full_name: str,
    username: str,
    email: str,
    password: str,
) -> User:
    """Insert a new user into PostgreSQL and return it."""
    session = get_session()
    if session is None:
        raise RuntimeError("DATABASE_URL no configurado")

    now = datetime.now(timezone.utc)
    user = User(
        user_id=uuid.uuid4(),
        full_name=full_name,
        username=username,
        email=email,
        password_hash=hash_password(password),
        is_active=True,
        created_at=now,
        updated_at=now,
    )
    try:
        session.add(user)
        session.commit()
        session.refresh(user)
        return user
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def user_exists(username: str, email: str) -> bool:
    """Check if a user with the given username or email already exists."""
    session = get_session()
    if session is None:
        return False
    try:
        return (
            session.query(User)
            .filter((User.username == username) | (User.email == email))
            .first()
            is not None
        )
    finally:
        session.close()

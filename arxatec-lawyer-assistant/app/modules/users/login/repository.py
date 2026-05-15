from __future__ import annotations

from app.config.database import get_session
from app.db.models import User


def get_user_by_username(username: str) -> User | None:
    """Fetch a user by username from PostgreSQL."""
    session = get_session()
    if session is None:
        return None
    try:
        return (
            session.query(User)
            .filter(User.username == username)
            .first()
        )
    finally:
        session.close()

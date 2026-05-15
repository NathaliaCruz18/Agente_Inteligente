from __future__ import annotations

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config.env import env


def verify_password(plain: str, hashed: str) -> bool:
    """Check a plain-text password against its hash."""
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def hash_password(plain: str) -> str:
    """Return the bcrypt hash of a plain-text password."""
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def create_access_token(subject: str) -> str:
    """Create a signed JWT for the given subject (username)."""
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=env.jwt_expiration_minutes,
    )
    payload = {"sub": subject, "exp": expire}
    return jwt.encode(
        payload,
        env.jwt_secret.get_secret_value(),
        algorithm=env.jwt_algorithm,
    )


def decode_access_token(token: str) -> str:
    """Decode a JWT and return the subject. Raises on invalid/expired tokens."""
    payload = jwt.decode(
        token,
        env.jwt_secret.get_secret_value(),
        algorithms=[env.jwt_algorithm],
    )
    sub: str | None = payload.get("sub")
    if sub is None:
        raise jwt.InvalidTokenError("Token sin subject")
    return sub

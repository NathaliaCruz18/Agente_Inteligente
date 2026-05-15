from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.config.env import env
from app.db.models import Base

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def get_engine() -> Engine | None:
    """Create or return the SQLAlchemy engine for PostgreSQL."""
    global _engine
    if _engine is None and env.database_url:
        _engine = create_engine(
            env.database_url,
            pool_pre_ping=True,
            echo=False,
        )
    return _engine


def get_session_factory() -> sessionmaker[Session] | None:
    """Return the session factory; None if DATABASE_URL is not set."""
    global _session_factory
    if _session_factory is not None:
        return _session_factory
    engine = get_engine()
    if engine is None:
        return None
    _session_factory = sessionmaker(
        engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )
    return _session_factory


def get_session() -> Session | None:
    """Return a new DB session, or None if database is not configured."""
    factory = get_session_factory()
    if factory is None:
        return None
    return factory()

import uuid
from sqlalchemy import select

from app.config.database import get_session
from app.db.models import Document as DocumentModel


def get_document_from_postgres(document_id: uuid.UUID) -> DocumentModel | None:
    """Fetch a single document by its UUID."""
    session = get_session()
    if session is None:
        return None
    try:
        stmt = select(DocumentModel).where(DocumentModel.document_id == document_id)
        return session.scalar(stmt)
    finally:
        session.close()
import uuid
from datetime import date, datetime

from app.config.database import get_session
from app.db.models import Document as DocumentModel

from .schemas import LegalDocumentsIngestMetadata


def _parse_date(s: str) -> date:
    return date.fromisoformat(s.strip()[:10])


def _parse_datetime(s: str) -> datetime:
    s = s.strip().replace("Z", "+00:00")
    return datetime.fromisoformat(s)


def save_document_to_postgres(metadata: LegalDocumentsIngestMetadata) -> None:
    """Persist document metadata in PostgreSQL (upsert by document_id)."""
    session = get_session()
    if session is None:
        return
    try:
        doc_id = uuid.UUID(metadata.document_id)
        effective = _parse_date(metadata.effective_date)
        created = _parse_datetime(metadata.created_at)
        updated = _parse_datetime(metadata.updated_at)
        row = DocumentModel(
            document_id=doc_id,
            title=metadata.title,
            jurisdiction=metadata.jurisdiction,
            legal_area=metadata.legal_area,
            subarea=metadata.subarea,
            source=metadata.source,
            status=metadata.status,
            version=metadata.version,
            effective_date=effective,
            language=metadata.language,
            s3_key=metadata.key,
            created_at=created,
            updated_at=updated,
        )
        session.merge(row)
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()

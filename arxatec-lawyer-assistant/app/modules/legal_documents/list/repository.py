import uuid
from dataclasses import dataclass
from datetime import date

from sqlalchemy import ColumnElement, func, select
from sqlalchemy.orm import Session

from app.config.database import get_session
from app.db.models import Document as DocumentModel


@dataclass(frozen=True, slots=True)
class ListDocumentsFilters:
    document_id: uuid.UUID | None
    user_id: uuid.UUID | None
    jurisdiction: str | None
    legal_area: str | None
    subarea: str | None
    source: str | None
    status: str | None
    language: str | None
    version: int | None
    title_contains: str | None
    effective_date_from: date | None
    effective_date_to: date | None


def _where_clauses(
    model: type[DocumentModel],
    f: ListDocumentsFilters,
) -> list[ColumnElement[bool]]:
    clauses: list[ColumnElement[bool]] = []
    if f.document_id is not None:
        clauses.append(model.document_id == f.document_id)
    if f.user_id is not None:
        clauses.append(model.user_id == f.user_id)
    if f.jurisdiction is not None:
        clauses.append(model.jurisdiction == f.jurisdiction)
    if f.legal_area is not None:
        clauses.append(model.legal_area == f.legal_area)
    if f.subarea is not None:
        clauses.append(model.subarea == f.subarea)
    if f.source is not None:
        clauses.append(model.source == f.source)
    if f.status is not None:
        clauses.append(model.status == f.status)
    if f.language is not None:
        clauses.append(model.language == f.language)
    if f.version is not None:
        clauses.append(model.version == f.version)
    if f.title_contains:
        clauses.append(model.title.ilike(f"%{f.title_contains}%"))
    if f.effective_date_from is not None:
        clauses.append(model.effective_date >= f.effective_date_from)
    if f.effective_date_to is not None:
        clauses.append(model.effective_date <= f.effective_date_to)
    return clauses


def count_documents(session: Session, filters: ListDocumentsFilters) -> int:
    stmt = select(func.count()).select_from(DocumentModel)
    wc = _where_clauses(DocumentModel, filters)
    if wc:
        stmt = stmt.where(*wc)
    total = session.scalar(stmt)
    return int(total or 0)


def fetch_documents_page(
    session: Session,
    *,
    filters: ListDocumentsFilters,
    skip: int,
    limit: int,
) -> list[DocumentModel]:
    stmt = select(DocumentModel)
    wc = _where_clauses(DocumentModel, filters)
    if wc:
        stmt = stmt.where(*wc)
    stmt = stmt.order_by(DocumentModel.updated_at.desc())
    stmt = stmt.offset(skip).limit(limit)
    return list(session.scalars(stmt).all())


def list_documents_from_postgres(
    *,
    filters: ListDocumentsFilters,
    skip: int,
    limit: int,
) -> tuple[list[DocumentModel], int]:
    """Return (rows, total_count) for the filtered query."""
    session = get_session()
    if session is None:
        return [], 0
    try:
        total = count_documents(session, filters)
        rows = fetch_documents_page(session, filters=filters, skip=skip, limit=limit)
        return rows, total
    finally:
        session.close()

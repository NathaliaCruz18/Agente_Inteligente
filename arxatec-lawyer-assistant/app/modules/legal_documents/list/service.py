from app.models.service import PaginationMeta

from .repository import ListDocumentsFilters, list_documents_from_postgres
from .schemas import (
    LegalDocumentListItem,
    LegalDocumentsListData,
    LegalDocumentsListResult,
)


def list_legal_documents_service(
    *,
    page: int,
    limit: int,
    filters: ListDocumentsFilters,
) -> LegalDocumentsListResult:
    skip = (page - 1) * limit
    rows, total = list_documents_from_postgres(
        filters=filters,
        skip=skip,
        limit=limit,
    )
    items = [LegalDocumentListItem.model_validate(r) for r in rows]
    total_pages = (total + limit - 1) // limit if limit > 0 else 0
    meta = PaginationMeta(
        total=total,
        total_pages=total_pages,
        page=page,
        limit=limit,
        has_next_page=page * limit < total,
        has_prev_page=page > 1,
    )
    return LegalDocumentsListResult(
        data=LegalDocumentsListData(items=items),
        meta=meta,
    )

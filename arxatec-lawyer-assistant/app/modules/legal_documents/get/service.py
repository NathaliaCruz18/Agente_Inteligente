import uuid
from fastapi import HTTPException

from .repository import get_document_from_postgres
from .schemas import LegalDocumentGetResult, LegalDocumentItem


def get_legal_document_service(document_id: uuid.UUID) -> LegalDocumentGetResult:
    row = get_document_from_postgres(document_id)

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Legal document not found",
        )

    item = LegalDocumentItem(
        document_id=row.document_id,
        title=row.title,
        jurisdiction=row.jurisdiction,
        legal_area=row.legal_area,
        subarea=row.subarea,
        source=row.source,
        status=row.status,
        version=row.version,
        effective_date=row.effective_date,
        language=row.language,
        s3_key=row.s3_key,
        user_id=row.user_id,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )

    return LegalDocumentGetResult(data=item)
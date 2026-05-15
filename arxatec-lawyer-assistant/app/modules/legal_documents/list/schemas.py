from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.service import PaginationMeta


class LegalDocumentListItem(BaseModel):
    """One legal document row as stored in PostgreSQL."""

    model_config = ConfigDict(from_attributes=True)

    document_id: UUID = Field(..., description="Document UUID")
    title: str = Field(..., description="Document title")
    jurisdiction: str = Field(..., description="Jurisdiction code")
    legal_area: str = Field(..., description="Legal area")
    subarea: str = Field(..., description="Legal subarea")
    source: str = Field(..., description="Source (e.g. BOE)")
    status: str = Field(..., description="Status (e.g. vigente)")
    version: int = Field(..., description="Document version")
    effective_date: date = Field(..., description="Effective date")
    language: str = Field(..., description="Language code")
    s3_key: str | None = Field(None, description="S3 object key if stored")
    user_id: UUID | None = Field(None, description="Owning user, if any")
    created_at: datetime = Field(..., description="Creation time (UTC)")
    updated_at: datetime = Field(..., description="Last update time (UTC)")


class LegalDocumentsListData(BaseModel):
    """Payload for list endpoint: items only."""

    items: list[LegalDocumentListItem] = Field(
        default_factory=list,
        description="Documents for the current page",
    )


class LegalDocumentsListResult(BaseModel):
    """Service result: data + pagination meta."""

    data: LegalDocumentsListData
    meta: PaginationMeta

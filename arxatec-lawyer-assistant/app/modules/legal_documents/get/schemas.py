from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field


class LegalDocumentItem(BaseModel):
    document_id: UUID = Field(..., description="Document UUID")
    title: str = Field(..., description="Document title")
    jurisdiction: str = Field(..., description="Jurisdiction code")
    legal_area: str = Field(..., description="Legal area")
    subarea: str = Field(..., description="Legal subarea")
    source: str = Field(..., description="Source")
    status: str = Field(..., description="Status")
    version: int = Field(..., description="Document version")
    effective_date: date = Field(..., description="Effective date")
    language: str = Field(..., description="Language code")
    s3_key: str | None = Field(None, description="S3 object key if stored")
    user_id: UUID | None = Field(None, description="Owning user, if any")
    created_at: datetime = Field(..., description="Creation time (UTC)")
    updated_at: datetime = Field(..., description="Last update time (UTC)")


class LegalDocumentGetResult(BaseModel):
    data: LegalDocumentItem
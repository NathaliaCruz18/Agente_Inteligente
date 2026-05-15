from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class LegalDocumentsIngestRequest(BaseModel):
    """Metadata accepted from client for legal document ingestion."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "title": "Ley de Contratos",
                "jurisdiction": "ES",
                "legal_area": "civil",
                "subarea": "contratos",
                "status": "vigente",
                "version": 1,
                "effective_date": "2025-01-01",
                "source": "BOE",
                "language": "es",
                "keywords": ["contrato", "arrendamiento"],
                "references": ["Ley 29/1994"],
                "created_at": "2025-01-31T12:00:00Z",
                "updated_at": "2025-01-31T12:00:00Z",
            }
        }
    )

    title: str = Field(..., description="Document title")
    jurisdiction: str = Field(
        ..., description="Jurisdiction (e.g. country or region code)"
    )
    legal_area: str = Field(..., description="Legal area (e.g. civil, penal)")
    subarea: str = Field(..., description="Legal subarea")
    status: str = Field(..., description="Status (e.g. vigente, derogado)")
    version: int = Field(..., description="Document version")
    effective_date: str = Field(..., description="Effective date (ISO or YYYY-MM-DD)")
    source: str = Field(..., description="Source (e.g. BOE, official gazette)")
    language: str = Field(..., description="Language code (e.g. es, en)")
    keywords: list[str] = Field(
        default_factory=list, description="Keywords for retrieval"
    )
    references: list[str] = Field(default_factory=list, description="Legal references")
    created_at: str = Field(..., description="Creation timestamp (ISO)")
    updated_at: str = Field(..., description="Last update timestamp (ISO)")

    @field_validator("effective_date")
    @classmethod
    def validate_effective_date(cls, value: str) -> str:
        date.fromisoformat(value.strip()[:10])
        return value

    @field_validator("created_at", "updated_at")
    @classmethod
    def validate_datetime(cls, value: str) -> str:
        datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        return value


class LegalDocumentsIngestMetadata(LegalDocumentsIngestRequest):
    """Resolved ingestion metadata used internally for persistence."""

    document_id: str = Field(..., description="Generated document UUID")
    key: str | None = Field(
        None,
        description="S3 object key (path in bucket), if uploaded",
    )

    @field_validator("document_id")
    @classmethod
    def validate_document_id(cls, value: str) -> str:
        UUID(value.strip())
        return value

    @field_validator("key")
    @classmethod
    def validate_key(cls, value: str | None) -> str | None:
        if value is None:
            return None
        v = value.strip()
        if not v:
            return None
        if v.startswith("s3://"):
            raise ValueError("key must be an S3 object key, not a full s3:// URI")
        return v


class IngestResponse(BaseModel):
    """Response after ingesting a legal document into LightRAG."""

    document_id: str = Field(..., description="Document UUID used as LightRAG doc id")
    track_id: str | None = Field(
        None,
        description="LightRAG pipeline track id from ainsert when text was indexed",
    )
    pages_with_text: int = Field(
        ...,
        ge=0,
        description="Number of source pages that contributed non-empty text",
    )

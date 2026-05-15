"""Metadata for legal documents aligned with PostgreSQL `documents` and LightRAG ingest."""


from pydantic import BaseModel, Field


class LegalDocumentMetadata(BaseModel):
    """Fields aligned with `app.db.models.Document` plus retrieval helpers."""

    document_id: str = Field(..., description="Primary key UUID as string")
    title: str
    jurisdiction: str
    legal_area: str
    subarea: str
    source: str
    status: str
    version: int
    effective_date: str
    language: str
    s3_key: str | None = Field(
        None,
        description="S3 object key when the file was uploaded",
    )
    keywords: list[str] = Field(default_factory=list)
    references: list[str] = Field(
        default_factory=list,
        description="Explicit references; complements KG edges from LightRAG",
    )
    created_at: str
    updated_at: str

    def to_header(self) -> str:
        """Structured preamble so LightRAG extracts entities (jurisdiction, areas, refs)."""
        lines = [
            "[LEGAL_DOCUMENT_METADATA]",
            f"document_id: {self.document_id}",
            f"title: {self.title}",
            f"jurisdiction: {self.jurisdiction}",
            f"legal_area: {self.legal_area}",
            f"subarea: {self.subarea}",
            f"source: {self.source}",
            f"status: {self.status}",
            f"version: {self.version}",
            f"effective_date: {self.effective_date}",
            f"language: {self.language}",
        ]
        if self.s3_key:
            lines.append(f"s3_key: {self.s3_key}")
        if self.keywords:
            lines.append(f"keywords: {', '.join(self.keywords)}")
        if self.references:
            lines.append(f"references: {', '.join(self.references)}")
        lines.append(f"created_at: {self.created_at}")
        lines.append(f"updated_at: {self.updated_at}")
        lines.append("[/LEGAL_DOCUMENT_METADATA]")
        return "\n".join(lines)

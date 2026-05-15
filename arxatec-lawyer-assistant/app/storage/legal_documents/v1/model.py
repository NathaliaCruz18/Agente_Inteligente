
from pydantic import BaseModel


class LegalDocumentsModel(BaseModel):
    document_id: str
    chunk_index: int
    jurisdiction: str
    legal_area: str
    subarea: str
    status: str
    version: int
    key: str | None = None  # S3 object key; only set when file was uploaded to S3
    effective_date: str
    source: str
    language: str
    keywords: list[str]
    references: list[str]
    created_at: str
    updated_at: str

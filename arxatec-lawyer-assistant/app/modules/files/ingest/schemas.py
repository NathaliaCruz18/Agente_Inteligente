from pydantic import BaseModel, ConfigDict, Field
from app.utils.shared.schemas.ai_usage import BillableAIUsage


class IngestRequest(BaseModel):
    """Request body for file ingestion."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "case_id": "case_001",
                "workspace_id": "workspace_xyz",
                "file_id": "file_abc",
                "folder_id": "folder_123",
                "file_name": "contract.pdf",
                "mime_type": "application/pdf",
                "file_key": "uploads/user_xyz/case_001/contract.pdf",
            }
        }
    )

    case_id: str | None = Field(None, description="Case/matter ID")
    workspace_id: str = Field(..., description="Workspace ID")
    file_id: str = Field(..., description="File ID")
    folder_id: str | None = Field(None, description="Folder ID")
    file_name: str = Field(..., description="Original file name")
    mime_type: str = Field(..., description="MIME type of the file")
    file_key: str = Field(
        ..., description="Storage key (e.g. S3 key) of the uploaded file"
    )


class IngestResponse(BaseModel):
    """
    Response after ingesting a file.

    The client receives this inside the standard HTTP response built with
    `app.utils.build_http_response.helpers.build_http_response`: the response
    body has `status`, `message`, `description`, `timestamp`, optional `path`,
    and `data` — where `data` is this model (ids, count).
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "ids": ["chunk_001", "chunk_002"],
                "count": 2,
            }
        }
    )

    ids: list[str] = Field(..., description="IDs of the stored chunks")
    count: int = Field(..., description="Total number of chunks stored")
    
    entities_sync_ok: bool = Field(default=True)
    timeline_sync_ok: bool = Field(default=True)
    warnings: list[str] = Field(default_factory=list)
    usage: list[BillableAIUsage] = Field(default_factory=list)
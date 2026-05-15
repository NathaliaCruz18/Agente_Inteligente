from pydantic import BaseModel, ConfigDict, Field
from typing import TypedDict


class IngestRequest(BaseModel):
    """Request body for file message ingestion (file URL/key + metadata)."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "file_url": "uploads/workspace_xyz/conv_abc/file.pdf",
                "conversation_id": "conv_abc123",
                "workspace_id": "workspace_xyz",
                "file_id": "file_001",
                "file_name": "document.pdf",
                "mime_type": "application/pdf",
            }
        }
    )

    file_url: str = Field(
        ...,
        description="Storage key/URL of the file (e.g. S3 key) to download and ingest",
    )
    conversation_id: str = Field(..., description="Conversation ID")
    workspace_id: str = Field(..., description="Workspace ID")
    file_id: str = Field(..., description="File ID")
    file_name: str = Field(..., description="Display name of the file")
    mime_type: str = Field(..., description="MIME type of the file")


class IngestResponse(BaseModel):
    """
    Response after ingesting a file message (document).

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


class CleanPage(TypedDict):
    page: int | None
    text: str

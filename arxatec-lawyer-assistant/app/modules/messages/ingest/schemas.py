from pydantic import BaseModel, ConfigDict, Field


class IngestRequest(BaseModel):
    """Request body for message ingestion."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "conversation_id": "conv_abc123",
                "workspace_id": "workspace_xyz",
                "message_id": "msg_001",
                "created_at": "2025-01-31T12:00:00Z",
                "message": "What is the deadline for the appeal?",
                "role": "user",
            }
        }
    )

    conversation_id: str = Field(..., description="Conversation ID")
    workspace_id: str = Field(..., description="Workspace ID")
    message_id: str = Field(..., description="Message ID")
    created_at: str = Field(..., description="Message timestamp (ISO)")
    message: str = Field(..., description="Message content")
    role: str = Field(..., description="Role: e.g. 'user' or 'assistant'")


class IngestResponse(BaseModel):
    """
    Response after ingesting a message.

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

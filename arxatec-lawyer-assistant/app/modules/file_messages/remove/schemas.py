from pydantic import BaseModel, ConfigDict, Field


class RemoveRequest(BaseModel):
    """Request body for removing a file message from the vector store by file_id."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "file_id": "file_001",
                "workspace_id": "workspace_xyz",
                "conversation_id": "conv_abc123",
            }
        }
    )

    file_id: str = Field(..., description="File ID whose chunks will be removed from the vector DB")
    workspace_id: str = Field(..., description="Workspace ID to scope deletion")
    conversation_id: str | None = Field(
        default=None,
        description="Optional conversation ID to scope deletion (recommended for safety)",
    )


class RemoveResponse(BaseModel):
    """
    Response after removing a file message from the vector store.

    The client receives this inside the standard HTTP response built with
    `app.utils.build_http_response.helpers.build_http_response`: the response
    body has `status`, `message`, `description`, `timestamp`, optional `path`,
    and `data` — where `data` is this model (deleted_ids, deleted_count).
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "deleted_ids": ["uuid-1", "uuid-2"],
                "deleted_count": 2,
            }
        }
    )

    deleted_ids: list[str] = Field(
        ...,
        description="IDs of the vector points removed from the store",
    )
    deleted_count: int = Field(
        ...,
        description="Total number of vector points removed",
    )

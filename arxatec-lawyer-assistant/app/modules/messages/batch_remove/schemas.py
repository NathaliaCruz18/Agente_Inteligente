from pydantic import BaseModel, ConfigDict, Field


class BatchRemoveRequest(BaseModel):
    """Request body for removing all messages of a conversation from the vector store."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "conversation_id": "conv_abc123",
                "workspace_id": "workspace_xyz",
            }
        }
    )

    conversation_id: str = Field(
        ...,
        description="Conversation ID; all vector points with this conversation_id will be removed",
    )
    workspace_id: str = Field(
        ...,
        description="Workspace ID; only points with this workspace_id are removed",
    )


class BatchRemoveResponse(BaseModel):
    """
    Response after removing all messages of a conversation from the vector store.

    The client receives this inside the standard HTTP response built with
    `app.utils.build_http_response.helpers.build_http_response`: the response
    body has `status`, `message`, `description`, `timestamp`, optional `path`,
    and `data` — where `data` is this model (deleted_ids, deleted_count).
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "deleted_ids": ["uuid-1", "uuid-2", "uuid-3"],
                "deleted_count": 3,
            }
        }
    )

    deleted_ids: list[str] = Field(
        ...,
        description="IDs of the vector points removed from the store",
    )
    deleted_count: int = Field(
        ...,
        description="Total number of vector points removed (all messages of the conversation)",
    )

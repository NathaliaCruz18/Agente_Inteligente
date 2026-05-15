from pydantic import BaseModel, ConfigDict, Field


class RemoveRequest(BaseModel):
    """Request body for removing a message from the vector store by message_id."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "message_id": "msg_001",
                "workspace_id": "workspace_xyz",
            }
        }
    )

    message_id: str = Field(
        ...,
        description="Message ID whose vector chunks must be removed from the vector store",
    )
    workspace_id: str = Field(
        ...,
        description="Workspace ID; only points with this workspace_id are removed",
    )


class RemoveResponse(BaseModel):
    """
    Response after removing a message from the vector store.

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

from pydantic import BaseModel, ConfigDict, Field, model_validator


class RemoveRequest(BaseModel):
    """
    Request body for removing file vectors from the vector store by metadata.

    workspace_id is required. Exactly one of file_id or folder_id must be provided:
    - If file_id is set: delete all vectors for that file in the workspace.
    - If folder_id is set: delete all vectors that have that folder_id in the workspace.
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "workspace_id": "workspace_xyz",
                "file_id": "file_abc",
            }
        }
    )

    workspace_id: str = Field(
        ...,
        description="Workspace ID; only points with this workspace_id are considered (required filter).",
    )
    file_id: str | None = Field(
        None,
        description="File ID; if set, delete all vector chunks for this file. Mutually exclusive with folder_id.",
    )
    folder_id: str | None = Field(
        None,
        description="Folder ID; if set, delete all vector chunks that have this folder_id. Mutually exclusive with file_id.",
    )

    @model_validator(mode="after")
    def require_file_id_or_folder_id(self) -> "RemoveRequest":
        if self.file_id is None and self.folder_id is None:
            raise ValueError("Either file_id or folder_id must be provided")
        if self.file_id is not None and self.folder_id is not None:
            raise ValueError("Only one of file_id or folder_id must be provided, not both")
        return self


class RemoveResponse(BaseModel):
    """
    Response after removing file vectors from the vector store.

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

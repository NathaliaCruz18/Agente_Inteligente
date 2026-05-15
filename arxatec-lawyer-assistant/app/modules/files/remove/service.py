from .repository import remove_files_by_metadata
from .schemas import RemoveRequest, RemoveResponse


def get_remove_service(req: RemoveRequest) -> RemoveResponse:
    """
    Remove from the files vector store all chunks matching the request metadata.

    If file_id is set: removes all vectors for that file in the workspace.
    If folder_id is set: removes all vectors that have that folder_id in the workspace.

    Returns RemoveResponse (deleted_ids, deleted_count). The controller sends this
    to the client as the `data` field of the standard HTTP response from
    `app.utils.build_http_response.helpers.build_http_response`.
    """
    deleted_ids = remove_files_by_metadata(
        workspace_id=req.workspace_id,
        file_id=req.file_id,
        folder_id=req.folder_id,
    )
    return RemoveResponse(deleted_ids=deleted_ids, deleted_count=len(deleted_ids))

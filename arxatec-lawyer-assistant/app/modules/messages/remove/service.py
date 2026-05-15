from .repository import remove_message_by_id
from .schemas import RemoveRequest, RemoveResponse


def get_remove_service(req: RemoveRequest) -> RemoveResponse:
    """
    Remove from the vector store all chunks associated with the given message_id.

    Returns RemoveResponse (deleted_ids, deleted_count). The controller sends this
    to the client as the `data` field of the standard HTTP response from
    `app.utils.build_http_response.helpers.build_http_response`.
    """
    deleted_ids = remove_message_by_id(req.message_id, req.workspace_id)
    return RemoveResponse(deleted_ids=deleted_ids, deleted_count=len(deleted_ids))

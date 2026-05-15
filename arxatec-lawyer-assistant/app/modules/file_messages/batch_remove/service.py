from .repository import remove_file_messages_by_conversation_id
from .schemas import BatchRemoveRequest, BatchRemoveResponse


def get_batch_remove_service(req: BatchRemoveRequest) -> BatchRemoveResponse:
    """
    Remove from the vector store all chunks of all file_messages for the given conversation_id.

    Returns BatchRemoveResponse (deleted_ids, deleted_count). The controller sends this
    to the client as the `data` field of the standard HTTP response from
    `app.utils.build_http_response.helpers.build_http_response`.
    """
    deleted_ids = remove_file_messages_by_conversation_id(
        conversation_id=req.conversation_id,
        workspace_id=req.workspace_id,
    )
    return BatchRemoveResponse(deleted_ids=deleted_ids, deleted_count=len(deleted_ids))

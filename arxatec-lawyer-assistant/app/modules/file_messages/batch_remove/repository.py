from typing import cast

from qdrant_client import models

from app.config.qdrant import qdrant
from app.storage.file_messages.v1.collection import NAME as FILE_MESSAGES_COLLECTION
from app.storage.file_messages.v1.store import get_vector_store


def remove_file_messages_by_conversation_id(
    conversation_id: str,
    workspace_id: str,
) -> list[str]:
    """
    Remove from the vector store all points whose metadata.conversation_id and metadata.workspace_id match.

    This deletes every chunk of every file_message belonging to that conversation in the workspace.
    Uses Qdrant scroll with filter to find point ids, then deletes them via the vector store.
    Returns the list of deleted point ids.
    """
    scroll_filter = models.Filter(
        must=[
            models.FieldCondition(
                key="metadata.conversation_id",
                match=models.MatchValue(value=conversation_id),
            ),
            models.FieldCondition(
                key="metadata.workspace_id",
                match=models.MatchValue(value=workspace_id),
            ),
        ],
    )

    point_ids: list[str] = []
    offset = None

    while True:
        records, next_offset = qdrant.scroll(
            collection_name=FILE_MESSAGES_COLLECTION,
            scroll_filter=scroll_filter,
            limit=100,
            offset=offset,
            with_payload=False,
            with_vectors=False,
        )
        for record in records:
            if record.id is not None:
                point_ids.append(str(record.id))
        if next_offset is None:
            break
        offset = next_offset

    if not point_ids:
        return point_ids

    vector_store = get_vector_store()
    vector_store.delete(ids=cast(list[str | int], point_ids))
    return point_ids

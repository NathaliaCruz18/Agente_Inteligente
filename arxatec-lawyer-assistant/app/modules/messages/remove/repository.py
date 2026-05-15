from typing import Any, cast

from qdrant_client import models

from app.config.qdrant import qdrant
from app.storage.messages.v1.collection import NAME as MESSAGES_COLLECTION
from app.storage.messages.v1.store import get_vector_store


def remove_message_by_id(message_id: str, workspace_id: str) -> list[str]:
    """
    Remove from the vector store all points whose metadata matches message_id and workspace_id.

    Uses Qdrant scroll with filter to find point ids, then deletes them via the vector store.
    Returns the list of deleted point ids (as strings).
    """
    # Build filter: message_id and workspace_id must match
    scroll_filter = models.Filter(
        must=cast(
            list[models.Condition],
            [
                models.FieldCondition(
                    key="metadata.message_id",
                    match=models.MatchValue(value=message_id),
                ),
                models.FieldCondition(
                    key="metadata.workspace_id",
                    match=models.MatchValue(value=workspace_id),
                ),
            ],
        )
    )

    point_ids: list[str] = []
    offset: Any = None

    # Paginated scroll: fetch all matching points in batches of 100
    while True:
        records, next_offset = qdrant.scroll(
            collection_name=MESSAGES_COLLECTION,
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

    # If no points match, return empty list without calling the store
    if not point_ids:
        return point_ids

    # Delete all collected point ids from the vector store
    vector_store = get_vector_store()
    vector_store.delete(ids=cast(list[str | int], point_ids))
    return point_ids

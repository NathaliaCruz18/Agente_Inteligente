from typing import cast

from qdrant_client import models

from app.config.qdrant import qdrant
from app.storage.file_messages.v1.collection import NAME as FILE_MESSAGES_COLLECTION
from app.storage.file_messages.v1.store import get_vector_store


def remove_file_message_by_id(
    file_id: str,
    workspace_id: str,
    conversation_id: str | None = None,
) -> list[str]:
    """
    Remove from the vector store all points whose metadata.file_id and metadata.workspace_id match.

    Optionally scopes by conversation_id. Uses Qdrant scroll with filter to find point ids,
    then deletes them via the vector store. Returns the list of deleted point ids.
    """
    must: list[models.Condition] = [
        models.FieldCondition(
            key="metadata.file_id",
            match=models.MatchValue(value=file_id),
        ),
        models.FieldCondition(
            key="metadata.workspace_id",
            match=models.MatchValue(value=workspace_id),
        ),
    ]
    if conversation_id is not None:
        must.append(
            models.FieldCondition(
                key="metadata.conversation_id",
                match=models.MatchValue(value=conversation_id),
            ),
        )

    scroll_filter = models.Filter(must=must)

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

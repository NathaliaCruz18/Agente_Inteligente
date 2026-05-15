from typing import Any, cast

from qdrant_client import models

from app.config.qdrant import qdrant
from app.storage.files.v1.collection import NAME as FILES_COLLECTION
from app.storage.files.v1.store import get_vector_store


def remove_files_by_metadata(
    workspace_id: str,
    file_id: str | None = None,
    folder_id: str | None = None,
) -> list[str]:
    """
    Removes from the file store vector all points whose metadata matches the criteria.

    `workspace_id` is required. `file_id` or `folder_id` must be provided (validated by the caller).
    - If `file_id`: deletes all fragments of that file in the workspace.
    - If `folder_id`: deletes all fragments that have that `folder_id` (e.g., 50 records → delete all 50).

    Uses Qdrant's filtered scroll to obtain the IDs, then removes them via the store vector.
    Returns the list of IDs of deleted points (as strings).
    """
    # Filter conditions: always by workspace_id; optionally by file_id or folder_id
    must: list[models.Condition] = [
        models.FieldCondition(
            key="metadata.workspace_id",
            match=models.MatchValue(value=workspace_id),
        ),
    ]
    if file_id is not None:
        must.append(
            models.FieldCondition(
                key="metadata.file_id",
                match=models.MatchValue(value=file_id),
            )
        )
    if folder_id is not None:
        must.append(
            models.FieldCondition(
                key="metadata.folder_id",
                match=models.MatchValue(value=folder_id),
            )
        )

    # Filter that Qdrant will apply when scrolling
    scroll_filter = models.Filter(must=must)
    point_ids: list[str] = []
    offset: Any = None

    # Paginated scroll: we iterate over all points that match the filter (batches of 100)
    while True:
        records, next_offset = qdrant.scroll(
            collection_name=FILES_COLLECTION,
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

    # If there are no points to delete, we return the empty list without calling the store
    if not point_ids:
        return point_ids

    # We delete all points obtained in the vector store in bulk
    vector_store = get_vector_store()
    vector_store.delete(ids=cast(list[str | int], point_ids))
    return point_ids

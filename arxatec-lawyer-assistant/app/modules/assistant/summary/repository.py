from typing import Any, cast

from qdrant_client import models
from qdrant_client.http.models import Record

from app.config.qdrant import qdrant
from app.storage.files.v1.collection import NAME as FILES_COLLECTION

from .schemas import FileChunkDocument, FileChunkMetadata


def get_case_chunks(workspace_id: str, case_id: str) -> list[FileChunkDocument]:
    """Fetch all chunks for a case using a bulk metadata filter in Qdrant."""
    must: list[models.Condition] = [
        models.FieldCondition(
            key="metadata.workspace_id",
            match=models.MatchValue(value=workspace_id),
        ),
        models.FieldCondition(
            key="metadata.case_id",
            match=models.MatchValue(value=case_id),
        ),
    ]
    scroll_filter = models.Filter(must=must)

    chunks: list[FileChunkDocument] = []
    offset: Any = None

    while True:
        records, next_offset = qdrant.scroll(
            collection_name=FILES_COLLECTION,
            scroll_filter=scroll_filter,
            limit=128,
            offset=offset,
            with_payload=True,
            with_vectors=False,
        )

        for record in records:
            document = _record_to_document(record)
            if document is not None:
                chunks.append(document)

        if next_offset is None:
            break
        offset = next_offset

    return chunks


def _record_to_document(record: Record) -> FileChunkDocument | None:
    """Convert a Qdrant record into a normalized chunk document."""
    payload = cast(dict[str, Any] | None, record.payload)
    if not payload:
        return None

    page_content = payload.get("page_content")
    metadata_raw = payload.get("metadata")

    if not isinstance(page_content, str) or not isinstance(metadata_raw, dict):
        return None

    metadata_with_id = dict(metadata_raw)
    metadata_with_id["_id"] = str(record.id)

    metadata = FileChunkMetadata(**metadata_with_id)
    return FileChunkDocument(metadata=metadata, page_content=page_content)

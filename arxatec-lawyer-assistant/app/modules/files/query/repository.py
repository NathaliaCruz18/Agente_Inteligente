from typing import cast

from qdrant_client import models

from app.storage.files.v1.store import get_vector_store

from .schemas import FileDocument, FileMetadata


def search_file_by_id(
    query: str,
    file_id: str,
    workspace_id: str,
) -> list[FileDocument]:

    vector_store = get_vector_store()

    must = cast(
        list[models.Condition],
        [
            models.FieldCondition(
                key="metadata.file_id",
                match=models.MatchValue(value=file_id),
            ),
            models.FieldCondition(
                key="metadata.workspace_id",
                match=models.MatchValue(value=workspace_id),
            ),
        ],
    )

    results = vector_store.similarity_search_with_score(
        query=query,
        k=10,
        filter=models.Filter(must=must),
    )

    threshold_score = 0.5
    min_results_wanted = 10

    high_quality_docs = [doc for doc, score in results if score >= threshold_score]

    if len(high_quality_docs) >= min_results_wanted:
        final_docs = high_quality_docs
    else:
        final_docs = [doc for doc, _ in results]

    return [
        FileDocument(
            metadata=FileMetadata(**doc.metadata), page_content=doc.page_content
        )
        for doc in final_docs
    ]

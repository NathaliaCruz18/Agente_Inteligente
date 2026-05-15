from langchain_core.embeddings import Embeddings
from langchain_qdrant import QdrantVectorStore

from app.config.qdrant import qdrant
from app.infrastructure.embeddings.factory import get_cohere_client
from app.storage.files.v1.collection import (
    EMBEDDING as FILES_EMBEDDING,
    NAME as FILES_COLLECTION,
    VECTOR_SIZE as FILES_VECTOR_SIZE,
)


def get_vector_store(embedding: Embeddings | None = None) -> QdrantVectorStore:
    return QdrantVectorStore(
        client=qdrant,
        collection_name=FILES_COLLECTION,
        embedding=embedding
        or get_cohere_client(
            model=FILES_EMBEDDING,
            output_dimension=FILES_VECTOR_SIZE,
        ).embeddings,
    )
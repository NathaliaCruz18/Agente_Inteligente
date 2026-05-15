from langchain_qdrant import QdrantVectorStore

from app.config.qdrant import qdrant
from app.infrastructure.embeddings.factory import get_cohere_client
from app.storage.legal_documents.v1.collection import (
    EMBEDDING as LEGAL_DOCUMENTS_EMBEDDING,
    NAME as LEGAL_DOCUMENTS_COLLECTION,
    VECTOR_SIZE as LEGAL_DOCUMENTS_VECTOR_SIZE,
)


def get_vector_store() -> QdrantVectorStore:
    vector_store = QdrantVectorStore(
        client=qdrant,
        collection_name=LEGAL_DOCUMENTS_COLLECTION,
        embedding=get_cohere_client(
            model=LEGAL_DOCUMENTS_EMBEDDING,
            output_dimension=LEGAL_DOCUMENTS_VECTOR_SIZE,
        ).embeddings,
    )
    return vector_store

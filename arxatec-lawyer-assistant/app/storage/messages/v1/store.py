from langchain_qdrant import QdrantVectorStore

from app.config.qdrant import qdrant
from app.infrastructure.embeddings.factory import get_cohere_client
from app.storage.messages.v1.collection import (
    EMBEDDING as MESSAGES_EMBEDDING,
    NAME as MESSAGES_COLLECTION,
    VECTOR_SIZE as MESSAGES_VECTOR_SIZE,
)


def get_vector_store() -> QdrantVectorStore:
    vector_store = QdrantVectorStore(
        client=qdrant,
        collection_name=MESSAGES_COLLECTION,
        embedding=get_cohere_client(
            model=MESSAGES_EMBEDDING,
            output_dimension=MESSAGES_VECTOR_SIZE,
        ).embeddings,
    )
    return vector_store

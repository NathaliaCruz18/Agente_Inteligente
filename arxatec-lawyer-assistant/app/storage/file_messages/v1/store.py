from langchain_qdrant import QdrantVectorStore

from app.config.qdrant import qdrant
from app.infrastructure.embeddings.factory import get_cohere_client
from app.storage.file_messages.v1.collection import (
    EMBEDDING as FILE_MESSAGES_EMBEDDING,
    NAME as FILE_MESSAGES_COLLECTION,
    VECTOR_SIZE as FILE_MESSAGES_VECTOR_SIZE,
)


def get_vector_store() -> QdrantVectorStore:
    vector_store = QdrantVectorStore(
        client=qdrant,
        collection_name=FILE_MESSAGES_COLLECTION,
        embedding=get_cohere_client(
            model=FILE_MESSAGES_EMBEDDING,
            output_dimension=FILE_MESSAGES_VECTOR_SIZE,
        ).embeddings,
    )
    return vector_store

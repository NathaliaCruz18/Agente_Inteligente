from langchain_core.documents import Document
from pydantic import BaseModel

from app.infrastructure.embeddings.factory import create_cohere_client
from app.storage.files.v1.collection import (
    EMBEDDING as FILES_EMBEDDING,
    VECTOR_SIZE as FILES_VECTOR_SIZE,
)
from app.storage.files.v1.store import get_vector_store
from app.utils.shared.schemas.ai_usage import AIUsage


class AddFilesResult(BaseModel):
    ids: list[str]
    usage: AIUsage | None = None


def add_files(files: list[Document]) -> AddFilesResult:
    cohere_client = create_cohere_client(
        model=FILES_EMBEDDING,
        output_dimension=FILES_VECTOR_SIZE,
    )

    vector_store = get_vector_store(embedding=cohere_client.embeddings)

    ids = vector_store.add_documents(documents=files)

    return AddFilesResult(
        ids=ids,
        usage=cohere_client.embeddings.usage,
    )
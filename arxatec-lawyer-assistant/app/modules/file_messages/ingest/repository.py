from langchain_core.documents import Document

from app.storage.file_messages.v1.store import get_vector_store


def add_file_messages(documents: list[Document]) -> list[str]:
    vector_store = get_vector_store()
    ids = vector_store.add_documents(documents=documents)
    return ids

from langchain_core.documents import Document

from app.storage.messages.v1.store import get_vector_store


def add_messages(messages: list[Document]) -> list[str]:
    vector_store = get_vector_store()

    ids = vector_store.add_documents(documents=messages)
    return ids

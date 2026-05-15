from pydantic import BaseModel


class FileMessagesModel(BaseModel):
    conversation_id: str
    workspace_id: str
    file_id: str
    file_name: str
    chunk_index: int
    mime_type: str
    page: int | None

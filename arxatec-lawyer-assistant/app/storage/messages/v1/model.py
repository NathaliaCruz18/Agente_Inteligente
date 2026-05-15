from pydantic import BaseModel


class MessagesModel(BaseModel):
    conversation_id: str
    workspace_id: str
    message_id: str
    created_at: str
    role: str
    chunk_index: int

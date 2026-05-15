from langchain_core.documents import Document

from app.storage.messages.v1.model import MessagesModel
from app.utils.chunking.service import dynamic_chunk_text
from app.utils.text_parser.service import clean_text

from .repository import add_messages
from .schemas import IngestRequest, IngestResponse


def get_ingest_service(req: IngestRequest) -> IngestResponse:
    """
    Ingest a message: clean text, chunk, embed and store for retrieval.

    Returns IngestResponse (ids, count). The controller sends this to the client
    as the `data` field of the standard HTTP response from
    `app.utils.build_http_response.helpers.build_http_response` (status, message,
    description, timestamp, path, data).
    """
    messages = []
    chunk_index = 0

    text = clean_text(req.message)
    chunked_text = dynamic_chunk_text(text)

    for chunk in chunked_text:
        file_model = MessagesModel(
            conversation_id=req.conversation_id,
            workspace_id=req.workspace_id,
            message_id=req.message_id,
            created_at=req.created_at,
            role=req.role,
            chunk_index=chunk_index,
        )

        message = Document(
            page_content=chunk,
            metadata=file_model.model_dump(),
        )
        messages.append(message)
        chunk_index += 1

    ids = add_messages(messages)

    return IngestResponse(ids=ids, count=len(ids))

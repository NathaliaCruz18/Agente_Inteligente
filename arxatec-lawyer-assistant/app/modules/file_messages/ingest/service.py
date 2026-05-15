from langchain_core.documents import Document

from app.infrastructure.aws.s3 import download_file_bytes
from app.storage.file_messages.v1.model import FileMessagesModel
from app.utils.chunking.service import dynamic_chunk_text
from app.utils.text_extraction.service import extract_pages_from_bytes
from app.utils.text_parser.service import clean_text

from .repository import add_file_messages
from .schemas import CleanPage, IngestRequest, IngestResponse


def get_ingest_service(req: IngestRequest) -> IngestResponse:
    """
    Ingest a file message: download from URL, extract/clean/chunk text, store chunks.

    Returns IngestResponse (ids, count). The controller sends this to the client
    as the `data` field of the standard HTTP response from
    `app.utils.build_http_response.helpers.build_http_response` (status, message,
    description, timestamp, path, data).
    """
    data = download_file_bytes(req.file_url)
    raw_pages = extract_pages_from_bytes(data=data, filename=req.file_url)
    cleaned_pages: list[CleanPage] = []
    for raw_page in raw_pages:
        text = clean_text(raw_page.get("text") or "")
        if not text.strip():
            continue
        cleaned_pages.append({"page": raw_page.get("page"), "text": text})

    documents: list[Document] = []
    chunk_index = 0

    for clean_page in cleaned_pages:
        for chunk in dynamic_chunk_text(clean_page["text"]):
            file_model = FileMessagesModel(
                conversation_id=req.conversation_id,
                workspace_id=req.workspace_id,
                file_id=req.file_id,
                file_name=req.file_name,
                chunk_index=chunk_index,
                mime_type=req.mime_type,
                page=clean_page.get("page"),
            )
            documents.append(
                Document(
                    page_content=chunk,
                    metadata=file_model.model_dump(),
                )
            )
            chunk_index += 1

    ids = add_file_messages(documents)
    return IngestResponse(ids=ids, count=len(ids))

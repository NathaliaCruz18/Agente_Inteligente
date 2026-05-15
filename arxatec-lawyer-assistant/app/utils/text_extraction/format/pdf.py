import os
import tempfile

from langchain_community.document_loaders import PyPDFLoader

from ..helpers import PageData


def extract_pages_pdf(data: bytes) -> list[PageData]:
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    try:
        tmp.write(data)
        tmp.flush()
        tmp.close()
        loader = PyPDFLoader(tmp.name)
        docs = loader.load()

        pages: list[PageData] = []
        for i, d in enumerate(docs):
            if d.page_content.strip():
                # Try to get page number from metadata, usually 0-indexed
                page_num = d.metadata.get("page", i) + 1
                pages.append({"page": page_num, "text": d.page_content})
        return pages
    finally:
        try:
            os.remove(tmp.name)
        except Exception:
            pass


def extract_pdf(data: bytes) -> str:
    pages = extract_pages_pdf(data)
    return "\n\n".join(p["text"] for p in pages)

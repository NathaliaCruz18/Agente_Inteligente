import os
import tempfile

from langchain_community.document_loaders import UnstructuredPowerPointLoader

from ..helpers import PageData


def extract_pages_pptx(data: bytes) -> list[PageData]:
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pptx")
    try:
        tmp.write(data)
        tmp.flush()
        tmp.close()
        loader = UnstructuredPowerPointLoader(tmp.name)
        docs = loader.load()

        pages: list[PageData] = []
        for i, d in enumerate(docs):
            if d.page_content.strip():
                # PPTX slides are usually pages
                page_num = d.metadata.get("page_number", i + 1)
                pages.append({"page": page_num, "text": d.page_content})
        return pages
    finally:
        try:
            os.remove(tmp.name)
        except Exception:
            pass


def extract_pptx(data: bytes) -> str:
    pages = extract_pages_pptx(data)
    return "\n\n".join(p["text"] for p in pages)

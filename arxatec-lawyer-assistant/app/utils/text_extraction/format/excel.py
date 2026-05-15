import os
import tempfile

from langchain_community.document_loaders import UnstructuredExcelLoader

from ..helpers import PageData


def extract_pages_excel(data: bytes) -> list[PageData]:
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx")
    try:
        tmp.write(data)
        tmp.flush()
        tmp.close()
        loader = UnstructuredExcelLoader(tmp.name)
        docs = loader.load()

        pages: list[PageData] = []
        for i, d in enumerate(docs):
            if d.page_content.strip():
                # Excel sheets
                page_num = d.metadata.get("page_number", i + 1)
                pages.append({"page": page_num, "text": d.page_content})
        return pages
    finally:
        try:
            os.remove(tmp.name)
        except Exception:
            pass


def extract_excel(data: bytes) -> str:
    pages = extract_pages_excel(data)
    return "\n\n".join(p["text"] for p in pages)

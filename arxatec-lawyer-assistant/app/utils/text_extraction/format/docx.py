import os
import tempfile

from langchain_community.document_loaders import UnstructuredWordDocumentLoader

from ..helpers import PageData


def extract_pages_docx(data: bytes) -> list[PageData]:
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    try:
        tmp.write(data)
        tmp.flush()
        tmp.close()
        
        loader = UnstructuredWordDocumentLoader(tmp.name)
        docs = loader.load()

        # Unimos todos los elementos extraídos (párrafos, títulos) en un solo texto continuo.
        # Esto evita que cada párrafo sea tratado como una "página" independiente,
        # preservando el contexto para el chunking dinámico posterior.
        full_text = "\n\n".join(d.page_content.strip() for d in docs if d.page_content.strip())

        if full_text:
            return [{"page": 1, "text": full_text}]
        
        return []
        
    finally:
        try:
            os.remove(tmp.name)
        except Exception:
            pass


def extract_docx(data: bytes) -> str:
    pages = extract_pages_docx(data)
    if not pages:
        return ""
    return pages[0]["text"]
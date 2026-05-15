from collections.abc import Callable
from loguru import logger

from .format.docx import extract_docx, extract_pages_docx
from .format.excel import extract_excel, extract_pages_excel
from .format.images import extract_image, extract_pages_image
from .format.pdf import extract_pages_pdf, extract_pdf
from .format.pptx import extract_pages_pptx, extract_pptx
from .helpers import PageData, clean_text, decode_plain_text, get_extension

Extractor = Callable[[bytes], str]
PageExtractor = Callable[[bytes], list[PageData]]

DOC_EXTRACTORS: dict[str, Extractor] = {
    ".pdf": extract_pdf,
    ".docx": extract_docx,
    ".xlsx": extract_excel,
    ".xls": extract_excel,
    ".pptx": extract_pptx,
}

DOC_PAGE_EXTRACTORS: dict[str, PageExtractor] = {
    ".pdf": extract_pages_pdf,
    ".docx": extract_pages_docx,
    ".xlsx": extract_pages_excel,
    ".xls": extract_pages_excel,
    ".pptx": extract_pages_pptx,
}

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}


def extract_text_from_bytes(
    data: bytes,
    *,
    filename: str | None = None,
) -> str:
    ext = get_extension(filename)

    if ext in DOC_EXTRACTORS:
        extractor = DOC_EXTRACTORS[ext]
        text = _safe_extract(extractor, f"DOCUMENTO {ext}", data, filename)
        if text is not None:
            return clean_text(text)

    if ext == ".txt":
        text = decode_plain_text(data, filename)
        return clean_text(text)

    if ext in IMAGE_EXTENSIONS:
        text = _safe_extract(extract_image, "IMAGEN OCR", data, filename)
        if text is not None:
            return clean_text(text)

    text = decode_plain_text(data, filename)
    return clean_text(text)


def extract_pages_from_bytes(
    data: bytes,
    *,
    filename: str | None = None,
) -> list[PageData]:
    ext = get_extension(filename)

    if ext in DOC_PAGE_EXTRACTORS:
        extractor = DOC_PAGE_EXTRACTORS[ext]
        pages = _safe_extract_pages(extractor, f"DOCUMENTO {ext}", data, filename)
        if pages is None:
            return []
        for p in pages:
            p["text"] = clean_text(p["text"])
        return pages

    if ext == ".txt":
        text = decode_plain_text(data, filename)
        return [{"page": 1, "text": clean_text(text)}] if text.strip() else []

    if ext in IMAGE_EXTENSIONS:
        pages = _safe_extract_pages(extract_pages_image, "IMAGEN OCR", data, filename)
        if pages is None:
            return []
        for p in pages:
            p["text"] = clean_text(p["text"])
        return pages

    text = decode_plain_text(data, filename)
    return [{"page": 1, "text": clean_text(text)}] if text.strip() else []

def _safe_extract(
    extractor: Extractor,
    kind: str,
    data: bytes,
    filename: str | None,
) -> str | None:
    try:
        text = extractor(data)
        logger.info(
            "Texto extraído desde {} (len={}, filename={!r})",
            kind,
            len(text),
            filename,
        )
        return text
    except Exception:
        logger.exception(
            "Error extrayendo texto desde {} (filename={!r})",
            kind,
            filename,
        )
        return None


def _safe_extract_pages(
    extractor: PageExtractor,
    kind: str,
    data: bytes,
    filename: str | None,
) -> list[PageData] | None:
    try:
        pages = extractor(data)
        logger.info(
            "Páginas extraídas desde {} (pages={}, filename={!r})",
            kind,
            len(pages),
            filename,
        )
        return pages
    except Exception:
        logger.exception(
            "Error extrayendo páginas desde {} (filename={!r})",
            kind,
            filename,
        )
        return None
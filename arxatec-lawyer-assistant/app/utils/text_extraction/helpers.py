import re
from typing import TypedDict

from loguru import logger


class PageData(TypedDict):
    page: int
    text: str


def clean_text(text: str) -> str:
    if not text:
        return ""

    text = re.sub(r"[\n\r\t\f\v]+", " ", text)

    text = re.sub(r"\s{2,}", " ", text)

    return text.strip()


def get_extension(filename: str | None) -> str:
    if not filename:
        return ""
    name = filename.lower().strip()
    if "." in name:
        return name[name.rfind(".") :]
    return ""


def decode_plain_text(data: bytes, filename: str | None) -> str:
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        text = data.decode("latin-1", errors="ignore")

    if not text.strip():
        logger.warning(
            "Bytes sin texto legible (len=%s, filename=%r)",
            len(data),
            filename,
        )

    return clean_text(text)

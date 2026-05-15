import io

import pytesseract  # type: ignore
from PIL import Image

from ..helpers import PageData


def extract_pages_image(data: bytes) -> list[PageData]:
    text = extract_image(data)
    if text:
        return [{"page": 1, "text": text}]
    return []


def extract_image(data: bytes) -> str:
    img: Image.Image = Image.open(io.BytesIO(data))
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")
    text = pytesseract.image_to_string(img)
    return text or ""

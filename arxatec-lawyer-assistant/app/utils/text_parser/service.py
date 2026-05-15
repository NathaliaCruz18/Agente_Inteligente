from .helpers import CleanerConfig
from .helpers import clean_text as _clean_text


def clean_text(text: str, *, cfg: CleanerConfig | None = None) -> str:
    return _clean_text(text, cfg=cfg)

import html
import re
import unicodedata
from collections import Counter
from collections.abc import Iterable, Sequence
from dataclasses import dataclass

from langchain_core.documents import Document
from loguru import logger

from .constants import (
    BLOCK_START_PATTERNS,
    FOOTER_HEADER_TOKENS,
    PAGE_LINE_PATTERNS,
)


@dataclass(frozen=True)
class CleanerConfig:
    min_repetition: int = 3
    max_line_for_repetition: int = 200
    collapse_blank_lines: bool = True
    locale: str = "es"


def _normalize(text: str) -> str:
    t = unicodedata.normalize("NFKC", text)
    t = html.unescape(t)
    t = t.replace("\r\n", "\n").replace("\r", "\n")
    t = re.sub(r"(?i)<br\s*/?>", "\n", t)
    t = re.sub(r"<[^>\n]+>", "", t)
    t = re.sub(r"[ \t\f\v]+", " ", t)
    return t


def _lines(text: str) -> list[str]:
    return text.split("\n")


def _is_page_line(line: str) -> bool:
    for pat in PAGE_LINE_PATTERNS:
        if re.search(pat, line, flags=re.IGNORECASE):
            return True
    return False


def _normalized_for_repeat(s: str) -> str:
    s2 = re.sub(r"\d+", "#", s.lower().strip())
    s2 = re.sub(r"\s+", " ", s2)
    return s2


def _collect_repetitions(lines: Iterable[str], cfg: CleanerConfig) -> set[str]:
    keys = (
        _normalized_for_repeat(line)
        for line in lines
        if len(line) <= cfg.max_line_for_repetition
    )
    counts = Counter(k for k in keys if k)
    return {k for k, c in counts.items() if c >= cfg.min_repetition}


def _is_drop_line(line: str, repeated_keys: set[str]) -> bool:
    if not line.strip():
        return False
    if _is_page_line(line):
        return True
    key = _normalized_for_repeat(line)
    if key in repeated_keys:
        return True
    low = line.lower()
    for token in FOOTER_HEADER_TOKENS:
        if token in low and len(line) <= 200:
            return True
    for pat in BLOCK_START_PATTERNS:
        if re.search(pat, line, flags=re.IGNORECASE):
            return True
    if re.fullmatch(r"^[\-\—\–\_]{3,}$", line.strip()):
        return True
    return False


def _is_bullet(line: str) -> bool:
    if re.match(r"^\s*[\-\*\•○]\s+", line):
        return True
    if re.match(r"^\s*\(?\d+(\.\d+)*[\)\.]?\s+", line):
        return True
    if re.match(r"^\s*[IVXLCDM]+\.\s+", line):
        return True
    return False


def _is_heading(line: str) -> bool:
    s = line.strip()
    if not s:
        return False
    if s.endswith(":") and len(s) >= 4:
        return True
    if re.match(r"^\s*(cap[ií]tulo|secci[oó]n)\b", s, flags=re.IGNORECASE):
        return True
    if re.fullmatch(r"[A-Z0-9\s\-\_]{4,}", s) and any(c.isalpha() for c in s):
        return True
    return False


def _should_join(prev: str, nxt: str) -> bool:
    if _is_bullet(nxt) or _is_heading(nxt):
        return False
    if prev.strip().endswith((".", "!", "?", ";", ":", ")")):
        return False
    if not nxt.strip():
        return False
    return True


def _join_lines_preserving_structure(lines: list[str]) -> list[str]:
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        cur = lines[i].strip()
        if not cur:
            out.append("")
            i += 1
            continue
        if _is_bullet(cur):
            j = i + 1
            blob = cur
            while (
                j < n
                and lines[j].strip()
                and not _is_bullet(lines[j])
                and not _is_heading(lines[j])
            ):
                nxt = lines[j].strip()
                if blob.endswith("-"):
                    blob = blob[:-1] + nxt.lstrip()
                elif _should_join(blob, nxt):
                    blob = blob + " " + nxt.lstrip()
                else:
                    break
                j += 1
            out.append(blob)
            i = j
            continue
        if _is_heading(cur):
            out.append(cur)
            i += 1
            continue
        j = i + 1
        blob = cur
        while j < n and lines[j].strip():
            nxt = lines[j].strip()
            if blob.endswith("-"):
                blob = blob[:-1] + nxt.lstrip()
                j += 1
                continue
            if _should_join(blob, nxt):
                blob = blob + " " + nxt.lstrip()
                j += 1
                continue
            break
        out.append(blob)
        i = j
    return out


def _collapse_blanks(lines: list[str]) -> list[str]:
    out: list[str] = []
    prev_blank = False
    for line in lines:
        blank = not line.strip()
        if blank:
            if not prev_blank:
                out.append("")
            prev_blank = True
        else:
            out.append(line.strip())
            prev_blank = False
    return out


def clean_text(raw_text: str, *, cfg: CleanerConfig | None = None) -> str:
    if not raw_text:
        return ""
    cfg = cfg or CleanerConfig()
    t = _normalize(raw_text)
    ls = _lines(t)
    reps = _collect_repetitions(ls, cfg)
    filtered: list[str] = []
    dropping_block = False
    for line in ls:
        if dropping_block:
            if not line.strip():
                dropping_block = False
            continue
        if _is_drop_line(line, reps):
            is_block_start = any(
                re.search(pat, line, flags=re.IGNORECASE)
                for pat in BLOCK_START_PATTERNS
            )
            if is_block_start:
                dropping_block = True
            continue
        filtered.append(line)
    joined = _join_lines_preserving_structure(filtered)
    lines = _collapse_blanks(joined) if cfg.collapse_blank_lines else joined
    return "\n".join(lines).strip()


class LegalTextCleaner:
    def __init__(self, cfg: CleanerConfig | None = None) -> None:
        self.cfg = cfg or CleanerConfig()

    def clean(self, text: str) -> str:
        return clean_text(text, cfg=self.cfg)

    def transform_documents(self, docs: Sequence[Document]) -> list[Document]:
        out: list[Document] = []
        for d in docs:
            cleaned = clean_text(d.page_content, cfg=self.cfg)
            out.append(Document(page_content=cleaned, metadata=dict(d.metadata)))
        return out

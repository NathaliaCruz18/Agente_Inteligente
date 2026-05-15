import hashlib
import re
from collections.abc import Iterable
from typing import Protocol, TypeVar


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def build_fingerprint(date_iso: str | None, title: str, description: str) -> str:
    base = f"{date_iso or 'unknown'}|{_norm(title)}|{_norm(description)[:160]}"
    return hashlib.sha1(base.encode("utf-8")).hexdigest()


class HasFingerprint(Protocol):
    fingerprint: str | None


TEvent = TypeVar("TEvent", bound=HasFingerprint)


def dedup_events[TEvent: HasFingerprint](events: Iterable[TEvent]) -> list[TEvent]:
    seen: set[str] = set()
    out: list[TEvent] = []

    for e in events:
        fp = e.fingerprint
        if not fp:
            continue
        if fp in seen:
            continue
        seen.add(fp)
        out.append(e)

    return out
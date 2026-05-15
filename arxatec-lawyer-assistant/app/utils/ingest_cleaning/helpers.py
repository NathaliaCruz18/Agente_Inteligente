from collections import Counter
from collections.abc import Callable, Iterable, Sequence
from typing import TypeVar

from .schemas import EntitySyncPayload, PageTextLike, TimelineEventSyncPayload

TPage = TypeVar("TPage", bound=PageTextLike)


def normalize_ws(s: str) -> str:
    return " ".join(s.split()).strip()


def clean_alias(alias: Sequence[str] | None, name: str) -> list[str]:
    if not alias:
        return []

    base = name.casefold()
    out: list[str] = []
    seen: set[str] = set()

    for a in alias:
        ax = normalize_ws(a)
        if not ax:
            continue
        if ax.casefold() == base:
            continue

        key = ax.casefold()
        if key in seen:
            continue

        seen.add(key)
        out.append(ax)

    return out


def drop_repeated_boilerplate(
    pages: Sequence[TPage],
    make_page: Callable[[int, str], TPage],
) -> list[TPage]:
    """
    Quita líneas repetidas (típico header/footer) que aparecen en muchas páginas.

    make_page: constructor del tipo de salida (ej: lambda page, text: PageText(page=page, text=text))
    """
    if len(pages) < 3:
        return [make_page(p.page, p.text) for p in pages]

    all_lines: list[str] = []
    for p in pages:
        lines = [normalize_ws(x) for x in p.text.splitlines()]
        all_lines.extend([x for x in lines if 3 <= len(x) <= 80])

    freq = Counter(all_lines)
    threshold = max(3, int(len(pages) * 0.6))
    drop = {line for line, c in freq.items() if c >= threshold}

    if not drop:
        return [make_page(p.page, p.text) for p in pages]

    cleaned: list[TPage] = []
    for p in pages:
        kept_lines: list[str] = []
        for raw in p.text.splitlines():
            ln = normalize_ws(raw)
            if not ln:
                continue
            if 3 <= len(ln) <= 80 and ln in drop:
                continue
            kept_lines.append(ln)

        text = "\n".join(kept_lines).strip()
        if text:
            cleaned.append(make_page(p.page, text))

    return cleaned


def dedupe_entities(items: Iterable[EntitySyncPayload]) -> list[EntitySyncPayload]:
    """
    Dedupe por name (porque en DB es @@unique([case_id, name])).
    Mergea alias + referencias y conserva la descripción más larga.
    Resuelve rol con prioridad determinística para evitar contradicciones por ruido del LLM.
    """
    best: dict[str, EntitySyncPayload] = {}

    ROLE_PRIORITY: dict[str, int] = {
        "JUEZ": 100,
        "FISCAL": 95,
        "ABOGADO": 90,
        "NOTARIO": 85,
        "PERITO": 80,
        "TESTIGO": 70,
        "DEMANDANTE": 60,
        "DEMANDADO": 60,
        "OTRO": 0,
    }

    def pick_role(a: str | None, b: str | None) -> str:
        ra = (a or "OTRO").strip().upper() or "OTRO"
        rb = (b or "OTRO").strip().upper() or "OTRO"

        if ra == rb:
            return ra

        if {ra, rb} == {"DEMANDANTE", "DEMANDADO"}:
            return "OTRO"

        pa = ROLE_PRIORITY.get(ra, 0)
        pb = ROLE_PRIORITY.get(rb, 0)
        return ra if pa >= pb else rb

    def merge_refs(a: EntitySyncPayload, b: EntitySyncPayload) -> None:
        pairs: set[tuple[str, int]] = set()

        for fid, pg in zip(
            a.get("reference_file_ids", []),
            a.get("reference_pages", []),
            strict=False,
        ):
            fid = (fid or "").strip()
            if fid and isinstance(pg, int) and pg >= 1:
                pairs.add((fid, pg))

        for fid, pg in zip(
            b.get("reference_file_ids", []),
            b.get("reference_pages", []),
            strict=False,
        ):
            fid = (fid or "").strip()
            if fid and isinstance(pg, int) and pg >= 1:
                pairs.add((fid, pg))

        ordered = sorted(pairs, key=lambda x: (x[0], x[1]))
        a["reference_file_ids"] = [x[0] for x in ordered]
        a["reference_pages"] = [x[1] for x in ordered]

    def merge_alias(a: EntitySyncPayload, b: EntitySyncPayload) -> None:
        seen = {x.casefold() for x in (a.get("alias") or []) if x}
        out = list(a.get("alias") or [])
        for x in b.get("alias") or []:
            s = (x or "").strip()
            if not s:
                continue
            k = s.casefold()
            if k in seen:
                continue
            seen.add(k)
            out.append(s)
        a["alias"] = out

    for it in items:
        name = (it.get("name") or "").strip()
        if not name:
            continue

        key = name.casefold()
        prev = best.get(key)

        if prev is None:
            best[key] = it
            continue

        if len(it.get("description") or "") > len(prev.get("description") or ""):
            prev["description"] = it["description"]

        merge_alias(prev, it)
        merge_refs(prev, it)

        prev["rol"] = pick_role(prev.get("rol"), it.get("rol"))

        best[key] = prev

    return list(best.values())


def dedupe_events(
    items: Iterable[TimelineEventSyncPayload],
) -> list[TimelineEventSyncPayload]:
    best: dict[str, TimelineEventSyncPayload] = {}

    for it in items:
        fp = it.get("fingerprint")
        key = fp or f"{it.get('date_iso') or ''}::{(it.get('title') or '').casefold()}"
        if key not in best:
            best[key] = it

    return list(best.values())

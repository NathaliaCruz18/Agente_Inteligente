import json
import re
from collections.abc import Mapping
from enum import Enum
from typing import TypeVar, cast, overload

from pydantic import BaseModel

from .constants import ROLE_KEYWORDS

TRes = TypeVar("TRes", bound=BaseModel)
TEntity = TypeVar("TEntity", bound=BaseModel)
TUsage = TypeVar("TUsage", bound=BaseModel)
TRoleEnum = TypeVar("TRoleEnum", bound=Enum)


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip()).lower()


def score_text(text: str) -> int:
    t = norm(text)
    score = 0
    for kws in ROLE_KEYWORDS.values():
        for kw in kws:
            if kw in t:
                score += 3
    if re.search(r"\([^)]+\)", text):
        score += 1
    if re.search(r"\b(Dr\.|Dra\.|Ing\.|Sr\.|Sra\.)\b", text):
        score += 1
    return score


def select_pages(
    pages: list[tuple[int | None, str]],
    max_pages: int,
) -> list[tuple[int | None, str]]:
    if len(pages) <= max_pages:
        return pages

    ranked = sorted(pages, key=lambda p: score_text(p[1]), reverse=True)

    if max_pages <= 20:
        return ranked[:max_pages]

    head_n = max_pages - 10
    selected = ranked[:head_n] + ranked[-10:]

    seen: set[tuple[int | None, str]] = set()
    out: list[tuple[int | None, str]] = []
    for page, text in selected:
        key = (page, norm(text[:120]))
        if key in seen:
            continue
        seen.add(key)
        out.append((page, text))

    return out[:max_pages]


def format_page(file_name: str, mime_type: str, page: int | None, text: str) -> str:
    return (
        "[PAGINA]\n"
        f"file_name: {file_name}\n"
        f"mime_type: {mime_type}\n"
        f"page: {page}\n"
        f"text: {text}\n"
    )


@overload
def infer_role_from_text(
    nombre: str, descripcion: str, role_enum: None = None
) -> str: ...


@overload
def infer_role_from_text[TRoleEnum: Enum](
    nombre: str,
    descripcion: str,
    role_enum: type[TRoleEnum],
) -> TRoleEnum: ...


def infer_role_from_text[TRoleEnum: Enum](
    nombre: str,
    descripcion: str,
    role_enum: type[TRoleEnum] | None = None,
) -> str | TRoleEnum:
    t = norm(f"{nombre} {descripcion}")

    def has(role_key: str) -> bool:
        return any(k in t for k in ROLE_KEYWORDS.get(role_key, []))

    role = "OTRO"
    if has("ABOGADO"):
        role = "ABOGADO"
    elif has("TESTIGO"):
        role = "TESTIGO"
    elif has("PERITO"):
        role = "PERITO"
    elif has("NOTARIO"):
        role = "NOTARIO"
    elif has("FISCAL"):
        role = "FISCAL"
    elif has("JUEZ"):
        role = "JUEZ"
    elif has("DEMANDANTE"):
        role = "DEMANDANTE"
    elif has("DEMANDADO"):
        role = "DEMANDADO"

    if role_enum is None:
        return role

    try:
        return role_enum(role)
    except Exception:
        try:
            return role_enum("OTRO")
        except Exception:
            return cast(TRoleEnum, role_enum("OTRO"))

def dedup_merge_response[TRes: BaseModel](res: TRes) -> TRes:
    entities_obj: object = getattr(res, "entities", []) or []
    entities: list[object] = (
        list(entities_obj) if isinstance(entities_obj, list) else []
    )

    seen: dict[str, object] = {}

    def norm_alias_list(arr: list[object]) -> list[str]:
        out: list[str] = []
        seen_a: set[str] = set()
        for a in arr:
            s = str(a or "").strip()
            if not s:
                continue
            k = s.casefold()
            if k in seen_a:
                continue
            seen_a.add(k)
            out.append(s)
        return out

    for e in entities:
        name_raw = str(getattr(e, "name", "") or "").strip()
        name = norm(name_raw)
        if not name:
            continue

        page_in = getattr(e, "page", None)
        page = page_in if isinstance(page_in, int) and page_in >= 1 else None

        key = f"{name}::{page if page is not None else 'none'}"

        if key not in seen:
            seen[key] = e
            continue

        prev = seen[key]

        prev_alias = norm_alias_list(list(getattr(prev, "alias", []) or []))
        e_alias = norm_alias_list(list(getattr(e, "alias", []) or []))
        merged_alias = norm_alias_list([*prev_alias, *e_alias])

        prev_rol = getattr(prev, "rol", None)
        e_rol = getattr(e, "rol", None)
        rol = prev_rol if str(prev_rol) != "OTRO" else e_rol

        prev_desc = str(getattr(prev, "description", "") or "")
        e_desc = str(getattr(e, "description", "") or "")
        description = e_desc if len(e_desc) >= len(prev_desc) else prev_desc or e_desc

        prev_name = str(getattr(prev, "name", "") or "").strip()
        best_name = (
            prev_name if len(prev_name) >= len(name_raw) else name_raw or prev_name
        )

        cls = prev.__class__
        seen[key] = cls(
            name=best_name,
            description=description,
            alias=merged_alias,
            rol=rol,
            page=page,
        )

    cls_res = res.__class__
    data: dict[str, object] = {"entities": list(seen.values())}

    if hasattr(res, "message"):
        data["message"] = getattr(res, "message", None)
    if hasattr(res, "usage"):
        data["usage"] = getattr(res, "usage", None)

    return cast(TRes, cls_res(**data))


def clean_response[TRes: BaseModel, TEntity: BaseModel](
    res: TRes,
    *,
    entity_cls: type[TEntity],
    role_enum: type[Enum] | None = None,
    default_description: str = "Mención detectada en el documento; requiere verificación en el texto.",
) -> TRes:
    out_entities: list[TEntity] = []

    entities_obj: object = getattr(res, "entities", []) or []
    entities: list[object] = (
        list(entities_obj) if isinstance(entities_obj, list) else []
    )

    def norm_alias_list(arr: list[object]) -> list[str]:
        out: list[str] = []
        seen_a: set[str] = set()
        for a in arr:
            s = str(a or "").strip()
            if not s:
                continue
            k = s.casefold()
            if k in seen_a:
                continue
            seen_a.add(k)
            out.append(s)
        return out

    for e in entities:
        name = str(getattr(e, "name", "") or "").strip()
        if not name:
            continue

        description = str(getattr(e, "description", "") or "").strip()
        if not description:
            description = default_description

        alias_in = list(getattr(e, "alias", []) or [])
        alias = norm_alias_list(alias_in)

        rol_in = getattr(e, "rol", None)
        rol: object = rol_in

        if role_enum is not None:
            try:
                rol = role_enum(str(rol_in))
            except Exception:
                try:
                    rol = role_enum("OTRO")
                except Exception:
                    rol = "OTRO"

        if str(rol) == "OTRO":
            rol = infer_role_from_text(name, description, role_enum=role_enum)

        page_in = getattr(e, "page", None)
        page: int | None = (
            page_in if isinstance(page_in, int) and page_in >= 1 else None
        )

        out_entities.append(
            entity_cls(
                name=name,
                description=description,
                alias=alias,
                rol=rol,
                page=page,
            )
        )

    cls_res = res.__class__
    data: dict[str, object] = {"entities": out_entities}

    if hasattr(res, "message"):
        data["message"] = getattr(res, "message", None)
    if hasattr(res, "usage"):
        data["usage"] = getattr(res, "usage", None)

    return cast(TRes, cls_res(**data))


def ai_content_to_str(content: object) -> str:
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts: list[str] = []
        for c in content:
            if isinstance(c, str):
                parts.append(c)
                continue
            if isinstance(c, Mapping):
                t = c.get("text")
                parts.append(
                    t if isinstance(t, str) else json.dumps(dict(c), ensure_ascii=False)
                )
                continue
            parts.append(str(c))
        return "".join(parts)

    return str(content)

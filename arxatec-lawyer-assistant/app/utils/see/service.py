import json
from typing import Any


def sse_event(data: str, event: str | None = None) -> str:
    normalized = data.replace("\r\n", "\n").replace("\r", "\n")
    parts = normalized.split("\n")

    out = ""
    if event:
        out += f"event: {event}\n"
    for part in parts:
        if part == "":
            out += "data:\n"
        else:
            out += f"data: {part}\n"

    out += "\n"
    return out


def sse_named_event(event: str, data: dict[str, Any] | str) -> str:
    if isinstance(data, dict):
        data = json.dumps(data, ensure_ascii=False)

    normalized = str(data).replace("\r\n", "\n").replace("\r", "\n")
    parts = normalized.split("\n")

    out = f"event: {event}\n"
    for part in parts:
        if part == "":
            out += "data:\n"
        else:
            out += f"data: {part}\n"

    out += "\n"
    return out

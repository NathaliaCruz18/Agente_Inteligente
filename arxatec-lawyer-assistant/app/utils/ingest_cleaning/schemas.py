from collections.abc import Sequence
from typing import Protocol, TypedDict

from pydantic import BaseModel, ConfigDict


class ExtractedPage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    page: int
    text: str | None = None


class EntitySyncPayload(TypedDict):
    name: str
    description: str
    alias: list[str]
    rol: str
    reference_file_ids: list[str]
    reference_pages: list[int]


class TimelineEventSyncPayload(TypedDict, total=False):
    date_iso: str | None
    precision: str
    title: str
    description: str
    participants: list[str]
    page: int | None
    evidence: str | None
    fingerprint: str


class DetectedEntityLike(Protocol):
    name: str | None
    description: str | None
    alias: Sequence[str] | None
    rol: object | None
    page: int | None 

class DetectedTimelineEventLike(Protocol):
    date_iso: str | None
    precision: object | None
    title: str | None
    description: str | None
    participants: Sequence[str] | None
    page: int | None
    evidence: str | None
    fingerprint: str | None


class PageTextLike(Protocol):
    page: int | None
    text: str

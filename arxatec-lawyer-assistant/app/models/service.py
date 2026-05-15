from typing import Any, Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")
M = TypeVar("M")


# Pagination params
class PaginationParams(BaseModel):
    """Query params for pagination: page, limit, skip."""

    page: int
    limit: int
    skip: int


# Pagination meta
class PaginationMeta(BaseModel):
    """Metadata for paginated responses."""

    total: int
    total_pages: int
    page: int
    limit: int
    has_next_page: bool
    has_prev_page: bool


# Base HTTP response
class BaseHttpResponse(BaseModel):
    """Base structure for all HTTP responses."""

    status: int
    message: str
    description: str
    timestamp: str
    path: str | None = None


# HTTP response with data only
class HttpResponseWithData(BaseHttpResponse, Generic[T]):
    """Response that includes a `data` payload."""

    data: T


# HTTP response with meta only
class HttpResponseWithMeta(BaseHttpResponse, Generic[M]):
    """Response that includes `meta` (e.g. pagination)."""

    meta: M


# HTTP response with both data and meta
class HttpResponseWithDataAndMeta(BaseHttpResponse, Generic[T, M]):
    """Response that includes both `data` and `meta`."""

    data: T
    meta: M


# Union type for all possible response shapes (for typing)
HttpResponse = (
    BaseHttpResponse
    | HttpResponseWithData[Any]
    | HttpResponseWithMeta[Any]
    | HttpResponseWithDataAndMeta[Any, Any]
)

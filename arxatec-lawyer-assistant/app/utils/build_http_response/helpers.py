from datetime import datetime, timezone

from app.constants.http_status import HTTP_STATUS_MESSAGES, UNKNOWN_ERROR_MESSAGE
from app.models.service import (
    BaseHttpResponse,
    HttpResponseWithDataAndMeta,
    HttpResponseWithMeta,
    HttpResponseWithData,
)


def build_http_response(
    status: int,
    description: str,
    path: str | None = None,
    data: object | None = None,
    meta: object | None = None,
) -> dict[str, object]:
    """
    Build a standardized HTTP response dict.

    Args:
        status: HTTP status code.
        description: Human-readable description of the response.
        path: Optional request path.
        data: Optional response payload.
        meta: Optional metadata (e.g. pagination).

    Returns:
        Dict suitable for JSONResponse content. Uses models from
        app.models.service; path/data/meta are included when provided.
    """
    message = HTTP_STATUS_MESSAGES.get(status, UNKNOWN_ERROR_MESSAGE)
    base = BaseHttpResponse(
        status=status,
        message=message,
        description=description,
        timestamp=datetime.now(timezone.utc).isoformat(),
        path=path,
    )

    if data is not None and meta is not None:
        return HttpResponseWithDataAndMeta(
            **base.model_dump(), data=data, meta=meta
        ).model_dump(exclude_none=True)
    if data is not None:
        return HttpResponseWithData(**base.model_dump(), data=data).model_dump(
            exclude_none=True
        )
    if meta is not None:
        return HttpResponseWithMeta(**base.model_dump(), meta=meta).model_dump(
            exclude_none=True
        )
    return base.model_dump(exclude_none=True)

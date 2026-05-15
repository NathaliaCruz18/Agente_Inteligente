from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from loguru import logger

from app.utils.build_http_response.helpers import build_http_response
from fastapi import FastAPI


async def validation_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    """Handle Pydantic validation errors (422)."""
    if not isinstance(exc, RequestValidationError):
        raise exc
    path = request.url.path
    errors = exc.errors()
    logger.error("Validation error (422) on {}: {}", path, errors)
    content = build_http_response(
        status.HTTP_422_UNPROCESSABLE_ENTITY,
        "Validation error",
        path=path,
        data=list(errors),
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=content,
    )


async def http_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handle explicit HTTP exceptions (4xx/5xx), including 404 Not Found."""
    if not isinstance(exc, StarletteHTTPException):
        raise exc
    path = request.url.path
    if exc.status_code >= 500:
        logger.error("HTTP {} on {}: {}", exc.status_code, path, exc.detail)
    else:
        logger.warning("HTTP {} on {}: {}", exc.status_code, path, exc.detail)
    message = (
        "Not found"
        if exc.status_code == status.HTTP_404_NOT_FOUND
        else (str(exc.detail) if isinstance(exc.detail, str) else "Request error")
    )
    content = build_http_response(
        exc.status_code,
        message,
        path=path,
        data=exc.detail if not isinstance(exc.detail, str) else None,
    )
    return JSONResponse(status_code=exc.status_code, content=content)


async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all for any unhandled exception; log and return 500."""
    path = request.url.path
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    logger.error("ERROR en {}: {}", path, exc)
    logger.exception("Traceback:")
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    content = build_http_response(
        status.HTTP_500_INTERNAL_SERVER_ERROR,
        "Internal server error",
        path=path,
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=content,
    )


def register_error_handlers(app: object) -> None:
    """Register global exception handlers on the FastAPI app."""

    if not isinstance(app, FastAPI):
        return
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, generic_exception_handler)

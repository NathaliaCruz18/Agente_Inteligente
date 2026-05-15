"""Middleware to log every incoming request and its response status."""

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from loguru import logger


async def request_logging_middleware(request: Request, call_next) -> Response:
    """Log request method + path on entry and method + path + status on exit."""
    method = request.method
    path = request.url.path
    query = request.url.query
    path_with_query = f"{path}?{query}" if query else path

    logger.info("→ {} {}", method, path_with_query)

    response = await call_next(request)

    logger.info("← {} {} → {}", method, path_with_query, response.status_code)
    return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Starlette middleware that logs each request and response status."""

    async def dispatch(self, request: Request, call_next) -> Response:
        return await request_logging_middleware(request, call_next)

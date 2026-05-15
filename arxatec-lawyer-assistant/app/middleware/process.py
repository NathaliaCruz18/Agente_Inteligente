"""Process-level error handlers. Last line of defense; ideally errors never reach here."""

import asyncio
import sys

from loguru import logger

from app.config.server import server


def _log_uncaught_exception(
    exc_type: type[BaseException], exc: BaseException, tb: object
) -> None:
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    logger.error("UNCAUGHT EXCEPTION")
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    logger.error(
        "Uncaught exception: {}",
        exc,
        exc_info=(exc_type, exc, tb),
    )
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    if not server.debug:
        logger.warning("Initiating shutdown...")
        sys.exit(1)


def _asyncio_exception_handler(
    loop: asyncio.AbstractEventLoop,
    context: dict[str, object],
) -> None:
    """Handle unhandled exceptions in asyncio tasks (like unhandledRejection in Node)."""
    exception = context.get("exception")
    message = context.get("message", "Unhandled exception in async task")
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    logger.error("UNHANDLED ASYNC EXCEPTION")
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    logger.error("{}: {}", message, exception)
    if exception and isinstance(exception, BaseException):
        logger.error("Stack: {}", getattr(exception, "__traceback__", None))
    logger.error("Context: {}", context)
    logger.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    # Do not exit - keep server alive (same as Node unhandledRejection)


def setup_process_error_handlers() -> None:
    """Register global handlers for uncaught errors (excepthook)."""
    sys.excepthook = _log_uncaught_exception
    logger.info("Process error handlers initialized")


def setup_asyncio_exception_handler() -> None:
    """Set asyncio exception handler (call from lifespan when loop is running)."""
    try:
        loop = asyncio.get_running_loop()
        loop.set_exception_handler(_asyncio_exception_handler)
        logger.info("Asyncio exception handler initialized")
    except RuntimeError:
        pass

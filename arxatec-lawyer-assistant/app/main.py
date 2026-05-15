from app.config.warnings import configure_warnings
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

configure_warnings()

from app.config.env import env
from app.config.logging import configure_logging
from app.config.qdrant import qdrant
from app.config.server import server
from app.lifespan import lifespan
from app.middleware.handlers import register_error_handlers
from app.middleware.process import setup_process_error_handlers
from app.middleware.request_logging import RequestLoggingMiddleware
from app.router import router as api_router
from app.config.docs import OPENAPI_TAGS

setup_process_error_handlers()


def _get_cors_origins() -> list[str]:
    return [
        origin.strip()
        for origin in env.cors_allowed_origins.split(",")
        if origin.strip()
    ]


def create_app() -> FastAPI:
    configure_logging()

    app = FastAPI(
        title=server.app_name,
        description="Legal assistant API. Natural-language queries over cases with context from cases, lawyers, clients, tasks, notes, and events.",
        debug=server.debug,
        version="0.0.1",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        openapi_tags=OPENAPI_TAGS,
    )

    app.state.env = env
    app.state.qdrant = qdrant

    cors_origins = _get_cors_origins()
    allow_credentials = "*" not in cors_origins
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins or ["*"],
        allow_credentials=allow_credentials,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_error_handlers(app)
    app.add_middleware(RequestLoggingMiddleware)
    app.include_router(api_router)
    return app


app = create_app()

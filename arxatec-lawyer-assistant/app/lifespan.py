from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from alembic.config import Config
from fastapi import FastAPI
from loguru import logger

from alembic import command
from app.config.cli import print_startup_banner
from app.config.database import get_engine
from app.config.env import env
from app.config.qdrant import qdrant
from app.middleware.process import setup_asyncio_exception_handler
from app.storage.legal_documents.lightrag.client import get_lightrag_client
from app.storage.migrations import migrate


def run_alembic_upgrade() -> None:
    """Run Alembic migrations (upgrade head) when DATABASE_URL is set."""

    if not env.database_url:
        return
    alembic_cfg = Config("alembic.ini")
    alembic_cfg.set_main_option("sqlalchemy.url", env.database_url)
    command.upgrade(alembic_cfg, "head")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    setup_asyncio_exception_handler()
    try:
        qdrant.get_collections()
        logger.info("Qdrant connected successfully")

        migrate()
        logger.info("Migrations completed")

        engine = get_engine()
        if engine is not None:
            run_alembic_upgrade()
            logger.info("PostgreSQL migrations completed")

        try:
            await get_lightrag_client().initialize_storages()
            logger.info("LightRAG (legal_documents) storages initialized")
        except Exception:
            logger.exception(
                "LightRAG (legal_documents) not initialized at startup; "
                "first ingest/query will call initialize_storages if keys are valid"
            )

        print_startup_banner()
    except Exception:
        logger.exception("Failed to connect to Qdrant or run migrations")

    yield

    try:
        await get_lightrag_client().finalize_storages()
        logger.info("LightRAG (legal_documents) finalize_storages completed")
    except Exception:
        logger.debug("LightRAG finalize skipped (client not configured or not initialized)")

    logger.info("Shutting down...")

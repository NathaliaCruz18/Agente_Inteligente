from typing import cast

from loguru import logger
from qdrant_client.models import Distance, VectorParams

from app.config.qdrant import qdrant

from .registry import COLLECTIONS


def migrate() -> None:
    for collection in COLLECTIONS:
        name = cast(str, collection["name"])
        size = cast(int, collection["vector_size"])
        distance = cast(Distance, collection["distance"])

        if not qdrant.collection_exists(name):
            qdrant.create_collection(
                collection_name=name,
                vectors_config=VectorParams(size=size, distance=distance),
            )
            logger.info("Created collection %s", name)
        else:
            info = qdrant.get_collection(name)
            existing_size = info.config.params.vectors.size  # type: ignore[union-attr]
            if existing_size != size:
                logger.warning(
                    "Collection %s has %d dims, expected %d — recreating",
                    name,
                    existing_size,
                    size,
                )
                qdrant.recreate_collection(
                    collection_name=name,
                    vectors_config=VectorParams(size=size, distance=distance),
                )
                logger.info("Recreated collection %s", name)
            else:
                logger.info("Collection %s already exists", name)


if __name__ == "__main__":
    try:
        migrate()
    except Exception:
        logger.exception("Migration failed")

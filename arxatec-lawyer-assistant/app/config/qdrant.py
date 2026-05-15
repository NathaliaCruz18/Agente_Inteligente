from qdrant_client import QdrantClient

from app.config.env import env

qdrant = QdrantClient(url=env.qdrant_url)

from qdrant_client.models import Distance

from app.constants.embedding import COHERE_EMBED_V4_0

EMBEDDING = COHERE_EMBED_V4_0

NAME = "file_messages"

VECTOR_SIZE = 1024

DISTANCE = Distance.COSINE

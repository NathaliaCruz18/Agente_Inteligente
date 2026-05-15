from functools import lru_cache

from app.config.env import env
from app.constants.embedding import (
    COHERE_EMBED_V4_0,
    TEXT_EMBEDDING_3_SMALL,
    VOYAGE_3_LARGE,
)
from app.infrastructure.embeddings.cohere_client import CohereClient
from app.infrastructure.embeddings.openai_client import OpenAIClient
from app.infrastructure.embeddings.voyage_client import VoyageClient


@lru_cache
def get_llm_client(model: str = TEXT_EMBEDDING_3_SMALL) -> OpenAIClient:
    if not env.openai_api_key:
        raise ValueError("OPENAI_API_KEY no configurado")

    api_key = env.openai_api_key.get_secret_value()
    return OpenAIClient(
        api_key=api_key,
        model=model,
    )


@lru_cache
def get_voyage_client(model: str = VOYAGE_3_LARGE) -> VoyageClient:
    if not env.voyage_api_key:
        raise ValueError("VOYAGE_API_KEY no configurado")

    api_key = env.voyage_api_key.get_secret_value()
    return VoyageClient(api_key=api_key, model=model)


def create_cohere_client(
    model: str = COHERE_EMBED_V4_0,
    output_dimension: int = 1024,
) -> CohereClient:
    if not env.cohere_api_key:
        raise ValueError("COHERE_API_KEY no configurado")

    api_key = env.cohere_api_key.get_secret_value()
    return CohereClient(
        api_key=api_key,
        model=model,
        output_dimension=output_dimension,
    )


@lru_cache
def get_cohere_client(
    model: str = COHERE_EMBED_V4_0,
    output_dimension: int = 1024,
) -> CohereClient:
    return create_cohere_client(
        model=model,
        output_dimension=output_dimension,
    )
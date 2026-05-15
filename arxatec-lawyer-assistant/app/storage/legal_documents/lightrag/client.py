"""Singleton LightRAG instance for global legal_documents knowledge (no workspace isolation).

Storage backends:
  - Graph   → Neo4j         (entities + relationships knowledge graph)
  - Vector  → Qdrant        (chunk + entity embeddings)
  - KV      → PostgreSQL    (LLM cache, text chunks)
  - Status  → PostgreSQL    (document ingestion status)

LLM legal search/extraction:
  - Groq
  - Llama 4 Scout

Important:
  - This client still uses OpenAI embeddings for LightRAG legal documents.
  - Billing usage for LightRAG LLM calls is collected only when a usage collector
    is active, for example during legal search.
"""

import os
import time
from functools import lru_cache, partial
from typing import Any
from urllib.parse import urlparse

from lightrag import LightRAG
from lightrag.llm.openai import openai_embed
from lightrag.utils import EmbeddingFunc
from loguru import logger
from openai import AsyncOpenAI
from pydantic import SecretStr

from app.config.env import env
from app.constants.embedding import TEXT_EMBEDDING_3_LARGE
from app.constants.llm import GROQ_LLAMA_4_SCOUT
from app.infrastructure.ai.usage_context import add_billable_ai_usage

_GROQ_BASE_URL = "https://api.groq.com/openai/v1"
_LEGAL_WORKSPACE = "legal_documents"

# Llama 4 Scout: cheap and fast for extraction/search support.
_EXTRACTION_MODEL = GROQ_LLAMA_4_SCOUT

# Larger chunks reduce the number of LightRAG extraction calls.
_CHUNK_TOKEN_SIZE = 4000
_CHUNK_OVERLAP_TOKEN_SIZE = 200


def _require_secret_str(secret: SecretStr | None, env_name: str) -> str:
    if secret is None:
        raise ValueError(f"{env_name} no configurado")
    return secret.get_secret_value()


def _read_number_kwarg(
    kwargs: dict[str, Any],
    key: str,
    default: int | float | None = None,
) -> int | float | None:
    value = kwargs.get(key)

    if isinstance(value, int | float):
        return value

    return default


def _build_messages(
    *,
    prompt: str,
    system_prompt: str | None,
    history_messages: list[dict[str, Any]] | None,
) -> list[dict[str, str]]:
    messages: list[dict[str, str]] = []

    if system_prompt:
        messages.append(
            {
                "role": "system",
                "content": system_prompt,
            }
        )

    for item in history_messages or []:
        role = item.get("role")
        content = item.get("content")

        if role not in {"system", "user", "assistant"}:
            continue

        if not isinstance(content, str) or not content.strip():
            continue

        messages.append(
            {
                "role": role,
                "content": content,
            }
        )

    messages.append(
        {
            "role": "user",
            "content": prompt,
        }
    )

    return messages


async def _llm_model_func(
    prompt: str,
    system_prompt: str | None = None,
    history_messages: list[dict[str, Any]] | None = None,
    **kwargs: Any,
) -> str:
    kwargs.pop("_priority", None)
    kwargs.pop("hashing_kv", None)

    keyword_extraction = bool(kwargs.pop("keyword_extraction", False))
    api_key = _require_secret_str(env.groq_api_key, "GROQ_API_KEY")

    spanish_prefix = (
        "Responde siempre en español. "
        "Extrae entidades, relaciones y descripciones en español."
    )

    effective_system = (
        f"{spanish_prefix}\n{system_prompt}" if system_prompt else spanish_prefix
    )

    task = "keyword_extraction" if keyword_extraction else "generation"

    logger.debug(
        "LightRAG llamada LLM iniciada | tarea={} modelo={} caracteres_prompt={}",
        task,
        _EXTRACTION_MODEL,
        len(prompt),
    )

    messages = _build_messages(
        prompt=prompt,
        system_prompt=effective_system,
        history_messages=history_messages,
    )

    client = AsyncOpenAI(
        api_key=api_key,
        base_url=_GROQ_BASE_URL,
    )

    temperature = _read_number_kwarg(kwargs, "temperature", 0)
    top_p = _read_number_kwarg(kwargs, "top_p", None)
    max_tokens = _read_number_kwarg(kwargs, "max_tokens", None)

    request_kwargs: dict[str, Any] = {
        "model": _EXTRACTION_MODEL,
        "messages": messages,
        "temperature": temperature,
    }

    if top_p is not None:
        request_kwargs["top_p"] = top_p

    if isinstance(max_tokens, int) and max_tokens > 0:
        request_kwargs["max_tokens"] = max_tokens

    t0 = time.perf_counter()

    try:
        response = await client.chat.completions.create(**request_kwargs)

        elapsed = time.perf_counter() - t0
        content = response.choices[0].message.content or ""

        usage = response.usage

        if usage is not None:
            add_billable_ai_usage(
                action="legal_search",
                provider="groq",
                model=_EXTRACTION_MODEL,
                input_tokens=usage.prompt_tokens,
                output_tokens=usage.completion_tokens,
                total_tokens=usage.total_tokens,
            )

            logger.info(
                "LightRAG uso LLM capturado | accion=legal_search tarea={} proveedor=groq modelo={} input_tokens={} output_tokens={} total_tokens={}",
                task,
                _EXTRACTION_MODEL,
                usage.prompt_tokens,
                usage.completion_tokens,
                usage.total_tokens,
            )
        else:
            logger.warning(
                "LightRAG no devolvió uso de tokens | tarea={} modelo={}",
                task,
                _EXTRACTION_MODEL,
            )

        logger.debug(
            "LightRAG llamada LLM completada | tarea={} modelo={} duracion={:.2f}s caracteres_respuesta={}",
            task,
            _EXTRACTION_MODEL,
            elapsed,
            len(content),
        )

        return content

    except Exception as exc:
        elapsed = time.perf_counter() - t0

        logger.error(
            "LightRAG llamada LLM falló | tarea={} modelo={} duracion={:.2f}s error={}",
            task,
            _EXTRACTION_MODEL,
            elapsed,
            exc,
        )

        raise


def _configure_lightrag_env() -> None:
    """Propagate our env config into the env vars that LightRAG backends read directly."""

    if env.neo4j_uri:
        os.environ.setdefault("NEO4J_URI", env.neo4j_uri)
        os.environ.setdefault("NEO4J_USERNAME", env.neo4j_username or "neo4j")

        if env.neo4j_password:
            os.environ.setdefault(
                "NEO4J_PASSWORD",
                env.neo4j_password.get_secret_value(),
            )

        logger.debug(
            "LightRAG Neo4j configurado | uri={} usuario={}",
            env.neo4j_uri,
            env.neo4j_username,
        )
    else:
        logger.warning(
            "NEO4J_URI no está configurado. Neo4JStorage fallará si se usa LightRAG."
        )

    if env.database_url:
        parsed = urlparse(env.database_url)

        os.environ.setdefault("POSTGRES_HOST", parsed.hostname or "localhost")
        os.environ.setdefault("POSTGRES_PORT", str(parsed.port or 5432))
        os.environ.setdefault("POSTGRES_USER", parsed.username or "")
        os.environ.setdefault("POSTGRES_PASSWORD", parsed.password or "")
        os.environ.setdefault("POSTGRES_DATABASE", parsed.path.lstrip("/"))

        logger.debug(
            "LightRAG PostgreSQL configurado | host={} puerto={} db={}",
            parsed.hostname,
            parsed.port,
            parsed.path.lstrip("/"),
        )
    else:
        logger.warning(
            "DATABASE_URL no está configurado. PGKVStorage / PGDocStatusStorage fallarán."
        )

    if env.qdrant_url:
        os.environ.setdefault("QDRANT_URL", env.qdrant_url)

        logger.debug(
            "LightRAG Qdrant configurado | url={}",
            env.qdrant_url,
        )
    else:
        logger.warning(
            "QDRANT_URL no está configurado. QdrantVectorDBStorage fallará."
        )


@lru_cache
def get_lightrag_client() -> LightRAG:
    logger.info("Construyendo cliente LightRAG para documentos legales...")

    openai_key = _require_secret_str(env.openai_api_key, "OPENAI_API_KEY")
    _require_secret_str(env.groq_api_key, "GROQ_API_KEY")

    _configure_lightrag_env()

    embedding = EmbeddingFunc(
        embedding_dim=3072,
        max_token_size=8192,
        model_name=TEXT_EMBEDDING_3_LARGE,
        func=partial(
            openai_embed.func,
            model=TEXT_EMBEDDING_3_LARGE,
            api_key=openai_key,
        ),
    )

    addon_params: dict[str, Any] = {
        "qdrant_url": env.qdrant_url or "http://localhost:6333",
    }

    client = LightRAG(
        working_dir=env.lightrag_working_dir,
        llm_model_func=_llm_model_func,
        embedding_func=embedding,
        llm_model_name=_EXTRACTION_MODEL,
        workspace=_LEGAL_WORKSPACE,
        summary_max_tokens=2048,
        chunk_token_size=_CHUNK_TOKEN_SIZE,
        chunk_overlap_token_size=_CHUNK_OVERLAP_TOKEN_SIZE,
        enable_llm_cache=True,
        graph_storage="Neo4JStorage",
        vector_storage="QdrantVectorDBStorage",
        kv_storage="PGKVStorage",
        doc_status_storage="PGDocStatusStorage",
        addon_params=addon_params,
    )

    logger.info(
        "Cliente LightRAG construido | modelo={} chunk_size={} graph=Neo4JStorage vector=QdrantVectorDBStorage kv=PGKVStorage",
        _EXTRACTION_MODEL,
        _CHUNK_TOKEN_SIZE,
    )

    return client
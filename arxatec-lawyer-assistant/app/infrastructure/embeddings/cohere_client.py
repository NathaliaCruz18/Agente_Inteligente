"""Cliente Cohere para vectores con captura de billed usage."""

from typing import Any, Literal, cast

import httpx
from langchain_core.embeddings import Embeddings

from app.constants.embedding import COHERE_EMBED_V4_0
from app.utils.shared.schemas.ai_usage import AIUsage

_COHERE_API_URL = "https://api.cohere.com/v2/embed"
_MAX_TEXTS_PER_REQUEST = 96

InputType = Literal["search_document", "search_query"]


class CohereEmbeddings(Embeddings):
    """Adaptador LangChain: dimensión configurable, búsqueda semántica y usage."""

    def __init__(
        self,
        api_key: str,
        model: str = COHERE_EMBED_V4_0,
        output_dimension: int = 1024,
        base_url: str = _COHERE_API_URL,
        timeout: float = 120.0,
    ) -> None:
        self._api_key = api_key
        self._model = model
        self._output_dimension = output_dimension
        self._base_url = base_url
        self._timeout = timeout
        self._input_tokens_used = 0

    @property
    def model(self) -> str:
        return self._model

    @property
    def usage(self) -> AIUsage | None:
        if self._input_tokens_used <= 0:
            return None

        return AIUsage(
            provider="cohere",
            model=self._model,
            input_tokens=self._input_tokens_used,
            output_tokens=0,
            total_tokens=self._input_tokens_used,
        )

    def reset_usage(self) -> None:
        self._input_tokens_used = 0

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self._api_key}",
            "Content-Type": "application/json",
        }

    def _build_payload(
        self,
        texts: list[str],
        input_type: InputType,
    ) -> dict[str, object]:
        return {
            "model": self._model,
            "texts": texts,
            "input_type": input_type,
            "embedding_types": ["float"],
            "output_dimension": self._output_dimension,
        }

    @staticmethod
    def _parse_input_tokens(data: dict[str, object]) -> int:
        meta = data.get("meta")
        if not isinstance(meta, dict):
            return 0

        billed_units = meta.get("billed_units")
        if not isinstance(billed_units, dict):
            return 0

        input_tokens = billed_units.get("input_tokens")
        if input_tokens is None:
            return 0

        try:
            return int(input_tokens)
        except (TypeError, ValueError):
            return 0

    def _record_usage(self, data: dict[str, object]) -> None:
        self._input_tokens_used += self._parse_input_tokens(data)

    def _parse_response(self, response: httpx.Response) -> list[list[float]]:
        if response.is_error:
            raise httpx.HTTPStatusError(
                f"{response.status_code} from Cohere API: {response.text}",
                request=response.request,
                response=response,
            )

        data = cast(dict[str, object], response.json())
        self._record_usage(data)
        return self._parse_vectors_body(data)

    @staticmethod
    def _parse_vectors_body(data: dict[str, object]) -> list[list[float]]:
        response_type = data.get("response_type")
        embeddings = data.get("embeddings")

        if response_type == "embeddings_floats" and isinstance(embeddings, list):
            rows = cast(list[list[Any]], embeddings)
            return [[float(x) for x in row] for row in rows]

        if isinstance(embeddings, dict):
            floats = embeddings.get("float")
            if isinstance(floats, list):
                rows = cast(list[list[Any]], floats)
                return [[float(x) for x in row] for row in rows]

        raise ValueError(f"Respuesta Cohere inesperada: {data!r}")

    def _post_sync(
        self,
        texts: list[str],
        input_type: InputType,
    ) -> list[list[float]]:
        with httpx.Client() as client:
            response = client.post(
                self._base_url,
                headers=self._headers(),
                json=self._build_payload(texts, input_type),
                timeout=self._timeout,
            )

        return self._parse_response(response)

    async def _post_async(
        self,
        texts: list[str],
        input_type: InputType,
    ) -> list[list[float]]:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self._base_url,
                headers=self._headers(),
                json=self._build_payload(texts, input_type),
                timeout=self._timeout,
            )

        return self._parse_response(response)

    def _embed_batched_sync(
        self,
        texts: list[str],
        input_type: InputType,
    ) -> list[list[float]]:
        if not texts:
            return []

        out: list[list[float]] = []

        for i in range(0, len(texts), _MAX_TEXTS_PER_REQUEST):
            batch = texts[i : i + _MAX_TEXTS_PER_REQUEST]
            out.extend(self._post_sync(batch, input_type))

        return out

    async def _aembed_batched(
        self,
        texts: list[str],
        input_type: InputType,
    ) -> list[list[float]]:
        if not texts:
            return []

        out: list[list[float]] = []

        for i in range(0, len(texts), _MAX_TEXTS_PER_REQUEST):
            batch = texts[i : i + _MAX_TEXTS_PER_REQUEST]
            out.extend(await self._post_async(batch, input_type))

        return out

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return self._embed_batched_sync(texts, "search_document")

    def embed_query(self, text: str) -> list[float]:
        return self._post_sync([text], "search_query")[0]

    async def aembed_documents(self, texts: list[str]) -> list[list[float]]:
        return await self._aembed_batched(texts, "search_document")

    async def aembed_query(self, text: str) -> list[float]:
        vectors = await self._post_async([text], "search_query")
        return vectors[0]


class CohereClient:
    def __init__(
        self,
        api_key: str,
        model: str = COHERE_EMBED_V4_0,
        output_dimension: int = 1024,
        base_url: str | None = None,
    ) -> None:
        self._embeddings = CohereEmbeddings(
            api_key=api_key,
            model=model,
            output_dimension=output_dimension,
            base_url=base_url or _COHERE_API_URL,
        )

    async def embed(self, text: str) -> list[float]:
        return await self._embeddings.aembed_query(text)

    @property
    def embeddings(self) -> CohereEmbeddings:
        return self._embeddings
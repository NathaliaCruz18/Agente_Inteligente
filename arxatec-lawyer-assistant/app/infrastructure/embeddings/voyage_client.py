from typing import List, Literal, Optional

import httpx
from langchain_core.embeddings import Embeddings

from app.constants.embedding import VOYAGE_3_LARGE

_MONGODB_VOYAGE_API_URL = "https://ai.mongodb.com/v1/embeddings"

InputType = Literal["query", "document"]


class VoyageEmbeddings(Embeddings):
    """LangChain Embeddings adapter for Voyage AI models served through
    MongoDB Atlas' Embedding and Reranking API (`https://ai.mongodb.com/v1`).

    Uses `input_type="document"` when embedding documents and
    `input_type="query"` when embedding search queries to optimize the
    vectors for semantic retrieval, per MongoDB/Voyage AI guidance.
    """

    def __init__(
        self,
        api_key: str,
        model: str = VOYAGE_3_LARGE,
        output_dimension: Optional[int] = None,
        output_dtype: Optional[str] = None,
        truncation: Optional[bool] = None,
        base_url: str = _MONGODB_VOYAGE_API_URL,
        timeout: float = 60.0,
    ) -> None:
        self._api_key = api_key
        self._model = model
        self._output_dimension = output_dimension
        self._output_dtype = output_dtype
        self._truncation = truncation
        self._base_url = base_url
        self._timeout = timeout

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self._api_key}",
            "Content-Type": "application/json",
            "Cache-Control": "no-cache, no-store",
            "Pragma": "no-cache",
        }

    def _build_payload(
        self, texts: List[str], input_type: Optional[InputType]
    ) -> dict[str, object]:
        payload: dict[str, object] = {"input": texts, "model": self._model}
        if input_type is not None:
            payload["input_type"] = input_type
        if self._output_dimension is not None:
            payload["output_dimension"] = self._output_dimension
        if self._output_dtype is not None:
            payload["output_dtype"] = self._output_dtype
        if self._truncation is not None:
            payload["truncation"] = self._truncation
        return payload

    @staticmethod
    def _parse_response(response: httpx.Response) -> List[List[float]]:
        if response.is_error:
            raise httpx.HTTPStatusError(
                f"{response.status_code} from MongoDB Voyage API: {response.text}",
                request=response.request,
                response=response,
            )
        data = response.json()["data"]
        return [item["embedding"] for item in sorted(data, key=lambda x: x["index"])]

    def _post_sync(
        self, texts: List[str], input_type: Optional[InputType]
    ) -> List[List[float]]:
        with httpx.Client() as client:
            response = client.post(
                self._base_url,
                headers=self._headers(),
                json=self._build_payload(texts, input_type),
                timeout=self._timeout,
            )
        return self._parse_response(response)

    async def _post_async(
        self, texts: List[str], input_type: Optional[InputType]
    ) -> List[List[float]]:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self._base_url,
                headers=self._headers(),
                json=self._build_payload(texts, input_type),
                timeout=self._timeout,
            )
        return self._parse_response(response)

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self._post_sync(texts, input_type="document")

    def embed_query(self, text: str) -> List[float]:
        return self._post_sync([text], input_type="query")[0]

    async def aembed_documents(self, texts: List[str]) -> List[List[float]]:
        return await self._post_async(texts, input_type="document")

    async def aembed_query(self, text: str) -> List[float]:
        vectors = await self._post_async([text], input_type="query")
        return vectors[0]


class VoyageClient:
    def __init__(self, api_key: str, model: str = VOYAGE_3_LARGE) -> None:
        self._embeddings = VoyageEmbeddings(api_key=api_key, model=model)

    async def embed(self, text: str) -> List[float]:
        return await self._embeddings.aembed_query(text)

    @property
    def embeddings(self) -> VoyageEmbeddings:
        return self._embeddings

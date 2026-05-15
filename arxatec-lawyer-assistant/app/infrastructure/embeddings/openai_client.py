from langchain_openai import OpenAIEmbeddings
from pydantic import SecretStr

from app.constants.embedding import TEXT_EMBEDDING_3_SMALL


class OpenAIClient:
    def __init__(self, api_key: str, model: str = TEXT_EMBEDDING_3_SMALL):
        self._model = OpenAIEmbeddings(api_key=SecretStr(api_key), model=model)

    async def embed(self, text: str) -> list[float]:
        response = await self._model.aembed_query(text)
        return response

    @property
    def embeddings(self) -> OpenAIEmbeddings:
        return self._model

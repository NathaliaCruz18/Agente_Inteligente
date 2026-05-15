from functools import lru_cache
from typing import Literal, Union

from app.config.env import env
from app.constants.llm import (
    DEEPSEEK_CHAT,
    GROQ_LLAMA_3_3_70B_VERSATILE,
)
from app.infrastructure.llm.deepseek_client import DeepSeekClient
from app.infrastructure.llm.groq_client import GroqClient

LLMProvider = Literal["deepseek", "groq"]
LLMClient = Union[DeepSeekClient, GroqClient]  # noqa: UP007


@lru_cache
def get_llm_client(
    model: str | None = None,
    provider: LLMProvider = "deepseek",
    max_tokens: int = 300,
) -> LLMClient:
    if provider == "groq":
        if not env.groq_api_key:
            raise ValueError("GROQ_API_KEY no configurado")
        api_key = env.groq_api_key.get_secret_value()
        return GroqClient(
            api_key=api_key,
            model=model or GROQ_LLAMA_3_3_70B_VERSATILE,
            temperature=0,
            max_tokens=max_tokens,
        )

    if not env.deepseek_api_key:
        raise ValueError("DEEPSEEK_API_KEY no configurado")
    api_key = env.deepseek_api_key.get_secret_value()
    return DeepSeekClient(
        api_key=api_key,
        model=model or DEEPSEEK_CHAT,
        temperature=0,
        max_tokens=max_tokens,
    )

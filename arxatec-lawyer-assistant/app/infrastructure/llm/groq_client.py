from collections.abc import AsyncGenerator
from typing import Any, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from loguru import logger
from pydantic import SecretStr

from app.constants.llm import GROQ_LLAMA_3_3_70B_VERSATILE
from app.infrastructure.ai.usage import extract_chat_usage


class TokenUsage(TypedDict, total=False):
    input_tokens: int
    output_tokens: int
    total_tokens: int


class StreamEvent(TypedDict, total=False):
    type: str
    content: str
    provider: str
    model: str
    input_tokens: int
    output_tokens: int
    total_tokens: int


def _extract_usage_dict(msg: Any) -> TokenUsage:
    usage = extract_chat_usage(msg)
    if usage is None:
        return {}

    return {
        "input_tokens": int(usage.input_tokens or 0),
        "output_tokens": int(usage.output_tokens or 0),
        "total_tokens": int(
            usage.total_tokens
            if usage.total_tokens is not None
            else (int(usage.input_tokens or 0) + int(usage.output_tokens or 0))
        ),
    }


class GroqClient:
    def __init__(
        self,
        api_key: str | None = None,
        model: str = GROQ_LLAMA_3_3_70B_VERSATILE,
        temperature: float = 1.0,
        max_retries: int = 1,
        max_tokens: int | None = 300,
        timeout: float | None = None,
        base_url: str | None = None,
    ):
        self.model_name = model
        self.model = ChatGroq(
            model=model,
            temperature=temperature,
            max_retries=max_retries,
            max_tokens=max_tokens,
            timeout=timeout,
            api_key=SecretStr(api_key) if api_key else None,
            base_url=base_url,
        )

    async def generate(
        self,
        human_prompt: str,
        system_prompt: str | None = None,
    ) -> str:
        messages: list[Any] = []
        if system_prompt:
            messages.append(SystemMessage(content=system_prompt))
        messages.append(HumanMessage(content=human_prompt))

        response = await self.model.ainvoke(messages)

        content = response.content
        if isinstance(content, list):
            return " ".join([str(c) for c in content if isinstance(c, str)])
        return str(content)

    async def generate_with_usage(
        self,
        human_prompt: str,
        system_prompt: str | None = None,
    ) -> tuple[str, TokenUsage]:
        messages: list[Any] = []
        if system_prompt:
            messages.append(SystemMessage(content=system_prompt))
        messages.append(HumanMessage(content=human_prompt))

        response = await self.model.ainvoke(messages)

        content = response.content
        text = (
            " ".join([str(c) for c in content if isinstance(c, str)])
            if isinstance(content, list)
            else str(content)
        )

        usage = _extract_usage_dict(response)
        return text, usage

    async def generate_stream(
        self,
        human_prompt: str,
        system_prompt: str | None = None,
    ) -> AsyncGenerator[StreamEvent | str]:
        messages: list[Any] = []
        if system_prompt:
            messages.append(
                SystemMessage(
                    content=system_prompt
                    + "\nRESPONDE SOLO LO QUE EL USUARIO NECESITA, SIN MOSTRAR PENSAMIENTOS INTERNOS."
                )
            )
        messages.append(HumanMessage(content=human_prompt))

        final_usage: TokenUsage = {}

        async for event in self.model.astream_events(messages, version="v2"):
            event_name = event.get("event")
            data = event.get("data", {})

            if event_name == "on_chat_model_stream":
                chunk = data.get("chunk")
                content = getattr(chunk, "content", None)

                if not content:
                    continue

                if isinstance(content, list):
                    for c in content:
                        if isinstance(c, str) and c:
                            yield {"type": "token", "content": c}
                else:
                    text = str(content)
                    if text:
                        yield {"type": "token", "content": text}

            elif event_name == "on_chat_model_end":
                output = data.get("output")
                usage = _extract_usage_dict(output)

                logger.info(
                    "groq on_chat_model_end model={} output_type={} usage={}",
                    self.model_name,
                    type(output).__name__,
                    usage,
                )

                if usage:
                    final_usage = usage

        if final_usage:
            yield {
                "type": "usage",
                "provider": "groq",
                "model": self.model_name,
                "input_tokens": final_usage.get("input_tokens", 0),
                "output_tokens": final_usage.get("output_tokens", 0),
                "total_tokens": final_usage.get("total_tokens", 0),
            }
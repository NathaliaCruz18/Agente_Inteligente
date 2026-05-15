from typing import Any

from app.utils.shared.schemas.ai_usage import AIAction, AIUsage, BillableAIUsage


def _to_int(value: object) -> int | None:
    if value is None:
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def build_usage(
    *,
    provider: str | None = None,
    model: str | None = None,
    input_tokens: int | None = None,
    output_tokens: int | None = None,
    total_tokens: int | None = None,
) -> AIUsage | None:
    computed_total = total_tokens

    if computed_total is None and (
        input_tokens is not None or output_tokens is not None
    ):
        computed_total = (input_tokens or 0) + (output_tokens or 0)

    if input_tokens is None and output_tokens is None and computed_total is None:
        return None

    if computed_total is not None and computed_total <= 0:
        return None

    return AIUsage(
        provider=provider,
        model=model,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_tokens=computed_total,
    )


def extract_chat_usage(
    msg: Any,
    *,
    provider: str | None = None,
    model: str | None = None,
) -> AIUsage | None:
    usage_meta = getattr(msg, "usage_metadata", None)
    if isinstance(usage_meta, dict) and usage_meta:
        usage = build_usage(
            provider=provider,
            model=model,
            input_tokens=_to_int(usage_meta.get("input_tokens")),
            output_tokens=_to_int(usage_meta.get("output_tokens")),
            total_tokens=_to_int(usage_meta.get("total_tokens")),
        )
        if usage is not None:
            return usage

    resp_meta = getattr(msg, "response_metadata", None)
    if isinstance(resp_meta, dict):
        token_usage = resp_meta.get("token_usage")
        if isinstance(token_usage, dict):
            prompt = _to_int(token_usage.get("prompt_tokens"))
            completion = _to_int(token_usage.get("completion_tokens"))
            total = _to_int(token_usage.get("total_tokens"))

            return build_usage(
                provider=provider,
                model=model,
                input_tokens=prompt,
                output_tokens=completion,
                total_tokens=total,
            )

    if isinstance(msg, dict):
        usage_meta_dict = msg.get("usage_metadata")
        if isinstance(usage_meta_dict, dict) and usage_meta_dict:
            usage = build_usage(
                provider=provider,
                model=model,
                input_tokens=_to_int(usage_meta_dict.get("input_tokens")),
                output_tokens=_to_int(usage_meta_dict.get("output_tokens")),
                total_tokens=_to_int(usage_meta_dict.get("total_tokens")),
            )
            if usage is not None:
                return usage

        response_meta_dict = msg.get("response_metadata")
        if isinstance(response_meta_dict, dict):
            token_usage = response_meta_dict.get("token_usage")
            if isinstance(token_usage, dict):
                prompt = _to_int(token_usage.get("prompt_tokens"))
                completion = _to_int(token_usage.get("completion_tokens"))
                total = _to_int(token_usage.get("total_tokens"))

                return build_usage(
                    provider=provider,
                    model=model,
                    input_tokens=prompt,
                    output_tokens=completion,
                    total_tokens=total,
                )

        generations = msg.get("generations")
        if isinstance(generations, list) and generations:
            first_generation = generations[0]
            if isinstance(first_generation, list) and first_generation:
                return extract_chat_usage(
                    first_generation[0],
                    provider=provider,
                    model=model,
                )

    return None


def to_billable_usage(
    *,
    action: AIAction,
    usage: AIUsage | None,
) -> BillableAIUsage | None:
    if usage is None:
        return None

    if not usage.provider or not usage.model:
        return None

    input_tokens = usage.input_tokens or 0
    output_tokens = usage.output_tokens or 0
    total_tokens = usage.total_tokens or input_tokens + output_tokens

    if total_tokens <= 0:
        return None

    return BillableAIUsage(
        action=action,
        provider=usage.provider,
        model=usage.model,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_tokens=total_tokens,
    )
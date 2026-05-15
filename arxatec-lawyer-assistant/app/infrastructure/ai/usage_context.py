from contextlib import contextmanager
from contextvars import ContextVar
from collections.abc import Iterator

from app.infrastructure.ai.usage import build_usage, to_billable_usage
from app.utils.shared.schemas.ai_usage import AIAction, AIProvider, BillableAIUsage


_ai_usage_bucket: ContextVar[list[BillableAIUsage] | None] = ContextVar(
    "ai_usage_bucket",
    default=None,
)


@contextmanager
def collect_billable_ai_usage() -> Iterator[list[BillableAIUsage]]:
    bucket: list[BillableAIUsage] = []
    token = _ai_usage_bucket.set(bucket)

    try:
        yield bucket
    finally:
        _ai_usage_bucket.reset(token)


def add_billable_ai_usage(
    *,
    action: AIAction,
    provider: AIProvider,
    model: str,
    input_tokens: int | None = None,
    output_tokens: int | None = None,
    total_tokens: int | None = None,
) -> None:
    bucket = _ai_usage_bucket.get()

    if bucket is None:
        return

    usage = build_usage(
        provider=provider,
        model=model,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_tokens=total_tokens,
    )

    billable_usage = to_billable_usage(
        action=action,
        usage=usage,
    )

    if billable_usage is None:
        return

    bucket.append(billable_usage)
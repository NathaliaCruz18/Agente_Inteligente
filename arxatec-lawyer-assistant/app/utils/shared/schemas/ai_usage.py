from typing import Literal

from pydantic import BaseModel, Field


AIAction = Literal[
    "chat",
    "ingest",
    "entities",
    "timeline",
    "summary",
    "draft",
    "speech_to_text",
    "embedding",
    "legal_search",
]

AIProvider = Literal[
    "groq",
    "openai",
    "deepseek",
    "cohere",
    "voyage",
    "other",
]


class AIUsage(BaseModel):
    provider: AIProvider | None = Field(None, description="AI provider")
    model: str | None = Field(None, description="Model used")
    input_tokens: int | None = Field(None, ge=0, description="Input tokens used")
    output_tokens: int | None = Field(None, ge=0, description="Output tokens used")
    total_tokens: int | None = Field(None, ge=0, description="Total tokens used")


class BillableAIUsage(BaseModel):
    action: AIAction = Field(..., description="Business action that caused usage")
    provider: AIProvider = Field(..., description="AI provider")
    model: str = Field(..., description="Model used")
    input_tokens: int = Field(default=0, ge=0, description="Input tokens used")
    output_tokens: int = Field(default=0, ge=0, description="Output tokens used")
    total_tokens: int = Field(..., ge=0, description="Total tokens used")
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.constants.llm import GROQ_LLAMA_3_3_70B_VERSATILE
from app.modules.entity.detect_ingest.schemas import PageText
from app.utils.shared.schemas.ai_usage import AIUsage


class DatePrecision(StrEnum):
    day = "day"
    month = "month"
    year = "year"
    unknown = "unknown"


class TimelineEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")

    date_iso: str | None = Field(None, description="Date in ISO format")
    precision: DatePrecision = Field(
        DatePrecision.unknown,
        description="Date precision",
    )

    title: str = Field(..., min_length=4, max_length=120)
    description: str = Field(..., min_length=12, max_length=400)

    participants: list[str] = Field(default_factory=list)

    page: int | None = Field(None, ge=1)
    evidence: str | None = Field(default=None, max_length=280)

    fingerprint: str | None = Field(None)


LLMProvider = Literal["deepseek", "groq"]


class DetectTimelineIngestRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "workspace_id": "workspace_xyz",
                "case_id": "case_001",
                "file_id": "file_abc",
                "file_name": "hearing_notes.pdf",
                "mime_type": "application/pdf",
                "pages": [
                    {
                        "page": 1,
                        "text": "On 15 January 2025, the preliminary hearing...",
                    }
                ],
                "hint": "Focus on court dates and deadlines",
                "max_events": 30,
                "max_pages": 60,
                "provider": "groq",
                "llm_max_tokens": 1400,
            }
        }
    )

    workspace_id: str = Field(..., description="Workspace ID")
    case_id: str = Field(..., description="Case ID")
    file_id: str = Field(..., description="File ID")
    file_name: str = Field(..., description="File name")
    mime_type: str = Field(..., description="MIME type")

    pages: list[PageText] = Field(..., min_length=1)

    hint: str | None = None
    max_events: int = Field(default=30, ge=1, le=120)
    max_pages: int = Field(default=60, ge=5, le=250)

    provider: LLMProvider = Field(default="groq")
    model: str = Field(default=GROQ_LLAMA_3_3_70B_VERSATILE)
    llm_max_tokens: int = Field(default=1400, ge=200, le=8000)


class DetectTimelineLLMResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    events: list[TimelineEvent] = Field(default_factory=list)
    message: str | None = None


class DetectTimelineIngestResponse(BaseModel):
    events: list[TimelineEvent] = Field(default_factory=list)
    message: str | None = None
    usage: AIUsage | None = None
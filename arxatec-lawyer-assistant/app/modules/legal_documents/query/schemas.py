from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

LegalQueryMode = Literal["local", "global", "hybrid", "naive", "mix", "bypass"]


class LegalQueryRequest(BaseModel):
    """Query the legal documents knowledge base (LightRAG)."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "question": "¿Qué dice la norma sobre plazos de prescripción?",
                "mode": "mix",
            }
        }
    )

    question: str = Field(..., description="Natural-language question")
    mode: LegalQueryMode = Field(
        default="mix",
        description="LightRAG retrieval mode (mix = KG + vector)",
    )


class LegalQueryResponse(BaseModel):
    answer: str = Field(..., description="LLM answer grounded on legal corpus")

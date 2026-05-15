from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.constants.llm import GROQ_LLAMA_3_3_70B_VERSATILE
from app.utils.shared.schemas.ai_usage import AIUsage


class EntityRole(StrEnum):
    DEMANDANTE = "DEMANDANTE"
    DEMANDADO = "DEMANDADO"
    JUEZ = "JUEZ"
    FISCAL = "FISCAL"
    TESTIGO = "TESTIGO"
    ABOGADO = "ABOGADO"
    PERITO = "PERITO"
    NOTARIO = "NOTARIO"
    OTRO = "OTRO"


class Entity(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    name: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    alias: list[str] = Field(default_factory=list)
    rol: EntityRole = Field(default=EntityRole.OTRO)
    page: int | None = Field(None, ge=1)


class PageText(BaseModel):
    page: int | None = Field(None)
    text: str = Field(..., min_length=1)


LLMProvider = Literal["deepseek", "groq"]


class DetectEntitiesIngestRequest(BaseModel):
    workspace_id: str
    case_id: str
    file_id: str
    file_name: str
    mime_type: str

    pages: list[PageText] = Field(..., min_length=1)

    hint: str | None = None
    max_entities: int = Field(default=25, ge=1, le=80)
    max_pages: int = Field(default=60, ge=5, le=250)

    provider: LLMProvider = Field(default="groq")
    model: str = Field(default=GROQ_LLAMA_3_3_70B_VERSATILE)
    llm_max_tokens: int = Field(default=1200, ge=200, le=8000)


class DetectEntitiesLLMResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    entities: list[Entity] = Field(default_factory=list)
    message: str | None = None


class DetectEntitiesIngestResponse(BaseModel):
    entities: list[Entity] = Field(default_factory=list)
    message: str | None = None
    usage: AIUsage | None = None
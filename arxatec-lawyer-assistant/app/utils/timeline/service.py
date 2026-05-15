from typing import TypeVar

from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from pydantic import BaseModel

from app.utils.entity.helpers import format_page, select_pages

from .constants import TIMELINE_PROMPT_TEMPLATE

TModel = TypeVar("TModel", bound=BaseModel)


def build_timeline_prompt(
    parser: PydanticOutputParser[TModel],
) -> PromptTemplate:
    return PromptTemplate(
        template=TIMELINE_PROMPT_TEMPLATE,
        input_variables=["documents_text", "max_events", "hint"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )


def build_documents_text_from_pages(
    *,
    file_name: str,
    mime_type: str,
    pages: list[tuple[int | None, str]],
    max_pages: int,
) -> str:
    selected = select_pages(pages, max_pages=max_pages)
    return "\n".join(
        format_page(file_name, mime_type, page, text) for page, text in selected
    )
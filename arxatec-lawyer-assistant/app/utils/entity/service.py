from collections.abc import Sequence

from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from pydantic import BaseModel

from .constants import ENTITIES_PROMPT_TEMPLATE
from .helpers import format_page, select_pages


def build_entities_prompt[TRes: BaseModel](
    parser: PydanticOutputParser[TRes],
) -> PromptTemplate:
    return PromptTemplate(
        template=ENTITIES_PROMPT_TEMPLATE,
        input_variables=["documents_text", "max_entities", "hint"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )


def build_documents_text_from_pages(
    *,
    file_name: str,
    mime_type: str,
    pages: Sequence[tuple[int | None, str]],
    max_pages: int,
) -> str:
    selected = select_pages(list(pages), max_pages=max_pages)
    return "\n".join(
        format_page(file_name, mime_type, page, text) for page, text in selected
    )

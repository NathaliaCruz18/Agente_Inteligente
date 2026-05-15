from typing import cast

from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from pydantic import BaseModel, Field

from app.infrastructure.llm.factory import get_llm_client


class QueryOptimization(BaseModel):
    query: str = Field(..., description="Consulta optimizada principal")
    alternatives: list[str] = Field(
        ...,
        description="Consultas alternativas semánticamente equivalentes",
        max_length=3,
    )


def query_optimizer(question: str) -> QueryOptimization:
    model = get_llm_client().model

    parser = PydanticOutputParser(pydantic_object=QueryOptimization)

    prompt = PromptTemplate(
        template="""
    Analiza el texto y extrae la intención principal de búsqueda.

    {format_instructions}

    Texto:
    {user_query}
    """,
        input_variables=["user_query"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )

    chain = prompt | model | parser

    optimized = chain.invoke({"user_query": question})

    return cast(QueryOptimization, optimized)

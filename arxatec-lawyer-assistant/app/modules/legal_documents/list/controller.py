import uuid
from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import JSONResponse

from app.config.database import get_session_factory
from app.modules.users.dependencies import verify_assistant_token
from app.utils.build_http_response.helpers import build_http_response

from .repository import ListDocumentsFilters
from .service import list_legal_documents_service

router = APIRouter()


@router.get(
    "/",
    summary="List legal documents",
    description=(
        "Returns legal document metadata from PostgreSQL with pagination. "
        "Optional query parameters filter by fields stored for each document."
    ),
    response_description="Standard HTTP response with items and pagination meta.",
    tags=["legal_documents"],
)
def list_legal_documents(
    page: Annotated[int, Query(ge=1, description="Page number (1-based)")] = 1,
    limit: Annotated[int, Query(ge=1, le=100, description="Page size")] = 20,
    document_id: Annotated[
        uuid.UUID | None,
        Query(description="Filter by exact document UUID"),
    ] = None,
    user_id: Annotated[
        uuid.UUID | None,
        Query(description="Filter by owner user UUID"),
    ] = None,
    jurisdiction: Annotated[
        str | None,
        Query(description="Exact match on jurisdiction"),
    ] = None,
    legal_area: Annotated[
        str | None,
        Query(description="Exact match on legal_area"),
    ] = None,
    subarea: Annotated[
        str | None,
        Query(description="Exact match on subarea"),
    ] = None,
    source: Annotated[
        str | None,
        Query(description="Exact match on source"),
    ] = None,
    status: Annotated[
        str | None,
        Query(description="Exact match on status"),
    ] = None,
    language: Annotated[
        str | None,
        Query(description="Exact match on language code"),
    ] = None,
    version: Annotated[
        int | None,
        Query(description="Exact match on version"),
    ] = None,
    title_contains: Annotated[
        str | None,
        Query(description="Case-insensitive substring match on title"),
    ] = None,
    effective_date_from: Annotated[
        date | None,
        Query(
            description=("Include documents with effective_date on or after this date")
        ),
    ] = None,
    effective_date_to: Annotated[
        date | None,
        Query(
            description=("Include documents with effective_date on or before this date")
        ),
    ] = None,
    _service: str = Depends(verify_assistant_token),
) -> JSONResponse:
    if get_session_factory() is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured",
        )

    def _strip_opt(s: str | None) -> str | None:
        if s is None:
            return None
        t = s.strip()
        return t if t else None

    filters = ListDocumentsFilters(
        document_id=document_id,
        user_id=user_id,
        jurisdiction=_strip_opt(jurisdiction),
        legal_area=_strip_opt(legal_area),
        subarea=_strip_opt(subarea),
        source=_strip_opt(source),
        status=_strip_opt(status),
        language=_strip_opt(language),
        version=version,
        title_contains=_strip_opt(title_contains),
        effective_date_from=effective_date_from,
        effective_date_to=effective_date_to,
    )

    result = list_legal_documents_service(page=page, limit=limit, filters=filters)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Legal documents retrieved",
            data=result.data.model_dump(mode="json"),
            meta=result.meta.model_dump(),
        ),
        status_code=200,
    )
import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path
from fastapi.responses import JSONResponse

from app.config.database import get_session_factory
from app.modules.users.dependencies import verify_assistant_token
from app.utils.build_http_response.helpers import build_http_response

from .service import get_legal_document_service

router = APIRouter()


@router.get(
    "/{document_id}",
    summary="Get a single legal document",
    description="Returns metadata for a single legal document by its UUID.",
    response_description="Standard HTTP response with the document data.",
    tags=["legal_documents"],
)
def get_legal_document(
    document_id: Annotated[uuid.UUID, Path(description="The exact UUID of the document")],
    _service: str = Depends(verify_assistant_token),
) -> JSONResponse:
    if get_session_factory() is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured",
        )

    result = get_legal_document_service(document_id=document_id)
    
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Legal document retrieved successfully",
            data=result.data.model_dump(mode="json"),
        ),
        status_code=200,
    )
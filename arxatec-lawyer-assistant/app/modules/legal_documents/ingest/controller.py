import json

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from app.modules.users.dependencies import get_current_user
from app.utils.build_http_response.helpers import build_http_response

from .schemas import LegalDocumentsIngestRequest
from .service import get_ingest_service

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


@router.post(
    "/ingest",
    summary="Ingest a legal document",
    description=(
        "Upload a document (PDF or DOCX) with metadata to ingest into LightRAG "
        "(knowledge graph + vectors) and persist metadata in PostgreSQL."
    ),
    response_description="Standard HTTP response with document_id, track_id, pages_with_text.",
    tags=["legal_documents"],
)
async def ingest(
    file: UploadFile = File(..., description="Document file (PDF or DOCX)"),
    metadata: str = Form(
        ...,
        description="JSON string with document metadata (title, jurisdiction, legal_area, etc.)",
    ),
    _current_user: str = Depends(get_current_user),
) -> JSONResponse:
    filename = file.filename or ""
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    if f".{ext}" not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type not allowed. Use one of: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    try:
        meta = LegalDocumentsIngestRequest.model_validate(json.loads(metadata))
    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=400, detail=f"Invalid metadata JSON: {e}"
        ) from e
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid metadata: {e}") from e

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="File is empty")

    res = await get_ingest_service(data=data, filename=filename, metadata=meta)
    if res.pages_with_text == 0:
        raise HTTPException(
            status_code=400,
            detail="No extractable text in document",
        )
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Document ingested successfully",
            data=res.model_dump(),
        ),
        status_code=200,
    )

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.modules.users.dependencies import get_current_user
from app.utils.build_http_response.helpers import build_http_response

from .schemas import LegalQueryRequest
from .service import get_legal_query_service

router = APIRouter()


@router.post(
    "/query",
    summary="Query legal documents (LightRAG)",
    description=(
        "Run a question against the ingested legal corpus using LightRAG "
        "(configurable mode: mix, local, global, hybrid, naive, bypass)."
    ),
    response_description="JSON with grounded answer text.",
    tags=["legal_documents"],
)
async def legal_query(
    req: LegalQueryRequest,
    _current_user: str = Depends(get_current_user),
) -> JSONResponse:
    res = await get_legal_query_service(req)
    return JSONResponse(
        content=build_http_response(
            status=200,
            description="Query completed",
            data=res.model_dump(),
        ),
        status_code=200,
    )

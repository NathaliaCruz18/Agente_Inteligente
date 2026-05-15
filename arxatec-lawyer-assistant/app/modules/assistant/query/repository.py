import uuid
from pathlib import Path
from typing import Any, cast

from lightrag import QueryParam
from loguru import logger
from qdrant_client import models
from sqlalchemy.orm import Session

from app.config.database import get_session
from app.db.models import Document as DocumentModel
from app.infrastructure.ai.usage_context import collect_billable_ai_usage
from app.storage.file_messages.v1.store import (
    get_vector_store as get_vector_file_messages_store,
)
from app.storage.files.v1.store import get_vector_store as get_vector_files_store
from app.storage.legal_documents.lightrag.client import get_lightrag_client
from app.storage.messages.v1.store import get_vector_store as get_vector_messages_store
from app.utils.shared.schemas.ai_usage import BillableAIUsage

from .schemas import (
    FileDocument,
    FileMessageDocument,
    FileMessageMetadata,
    FileMetadata,
    MessageDocument,
    MessageMetadata,
)

_LEGAL_RAG_QUERY_PARAM = QueryParam(mode="mix", stream=False, enable_rerank=False)


def _ordered_lightrag_file_paths(data: dict[str, Any]) -> list[str]:
    ordered: list[str] = []
    seen: set[str] = set()

    for ref in data.get("references") or []:
        fp = (ref.get("file_path") or "").strip()
        if fp and fp != "unknown_source" and fp not in seen:
            seen.add(fp)
            ordered.append(fp)

    if ordered:
        return ordered

    for ch in data.get("chunks") or []:
        fp = (ch.get("file_path") or "").strip()
        if fp and fp != "unknown_source" and fp not in seen:
            seen.add(fp)
            ordered.append(fp)

    return ordered


def _find_document_by_lightrag_file_path(
    session: Session,
    file_path: str,
) -> DocumentModel | None:
    try:
        doc_id = uuid.UUID(file_path)

        doc = (
            session.query(DocumentModel)
            .filter(DocumentModel.document_id == doc_id)
            .one_or_none()
        )

        if doc is not None:
            return cast(DocumentModel | None, doc)

    except ValueError:
        pass

    basename = Path(file_path).name

    return (
        session.query(DocumentModel)
        .filter(DocumentModel.s3_key.isnot(None))
        .filter(DocumentModel.s3_key.like(f"%/{basename}"))
        .first()
    )


def _resolve_lightrag_references(raw: dict[str, Any]) -> list[dict[str, str | None]]:
    data = raw.get("data")

    if not isinstance(data, dict):
        return []

    paths = _ordered_lightrag_file_paths(data)

    if not paths:
        return []

    session = get_session()

    if session is None:
        logger.warning("No se pudo resolver referencias legales: sesión de base de datos no disponible")
        return []

    try:
        out: list[dict[str, str | None]] = []
        seen_ids: set[uuid.UUID] = set()

        for fp in paths:
            doc = _find_document_by_lightrag_file_path(session, fp)

            if doc is None or doc.document_id in seen_ids:
                continue

            seen_ids.add(doc.document_id)

            out.append(
                {
                    "file_key": doc.s3_key,
                    "title_reference": doc.title,
                }
            )

        return out

    finally:
        session.close()


async def search_legal_documents_with_references(
    query: str,
) -> tuple[str, list[dict[str, str | None]], list[BillableAIUsage]]:
    """
    Ejecuta una búsqueda legal con LightRAG.

    Devuelve:
      - texto legal recuperado/generado por LightRAG
      - referencias legales encontradas
      - usos billables capturados durante llamadas LLM internas de LightRAG
    """
    try:
        rag = get_lightrag_client()
        await rag.initialize_storages()

        logger.info(
            "Iniciando búsqueda legal con LightRAG | caracteres_pregunta={}",
            len(query),
        )

        with collect_billable_ai_usage() as legal_usage:
            raw = await rag.aquery_llm(
                query.strip(),
                param=_LEGAL_RAG_QUERY_PARAM,
                system_prompt=None,
            )

            llm_resp = raw.get("llm_response") or {}
            text = ""

            if llm_resp.get("is_streaming"):
                it = llm_resp.get("response_iterator")

                if it is not None:
                    parts: list[str] = []

                    async for chunk in it:
                        parts.append(str(chunk))

                    text = "".join(parts).strip()
            else:
                text = str(llm_resp.get("content") or "").strip()

            usages = list(legal_usage)

        refs = _resolve_lightrag_references(raw) if isinstance(raw, dict) else []

        total_tokens = sum(item.total_tokens for item in usages)

        logger.info(
            "Búsqueda legal finalizada | referencias={} usos_billables={} tokens_totales={}",
            len(refs),
            len(usages),
            total_tokens,
        )

        return text, refs, usages

    except Exception:
        logger.exception("Falló la búsqueda legal con LightRAG")
        return "", [], []


def search_file_by_case(
    query: str,
    workspace_id: str,
    case_id: str | None = None,
) -> list[FileDocument]:
    vector_store = get_vector_files_store()

    must = cast(
        list[models.Condition],
        [
            models.FieldCondition(
                key="metadata.workspace_id",
                match=models.MatchValue(value=workspace_id),
            ),
        ],
    )

    if case_id:
        must.append(
            models.FieldCondition(
                key="metadata.case_id",
                match=models.MatchValue(value=case_id),
            ),
        )

    results = vector_store.similarity_search_with_score(
        query=query,
        k=10,
        filter=models.Filter(must=must),
    )

    threshold_score = 0.8
    min_results_wanted = 3

    high_quality_docs = [doc for doc, score in results if score >= threshold_score]

    if len(high_quality_docs) >= min_results_wanted:
        final_docs = high_quality_docs
    else:
        final_docs = [doc for doc, _ in results]

    return [
        FileDocument(
            metadata=FileMetadata(**doc.metadata),
            page_content=doc.page_content,
        )
        for doc in final_docs
    ]


def search_messages_by_case(
    query: str,
    conversation_id: str,
    workspace_id: str,
) -> list[MessageDocument]:
    vector_store = get_vector_messages_store()

    must = cast(
        list[models.Condition],
        [
            models.FieldCondition(
                key="metadata.conversation_id",
                match=models.MatchValue(value=conversation_id),
            ),
            models.FieldCondition(
                key="metadata.workspace_id",
                match=models.MatchValue(value=workspace_id),
            ),
        ],
    )

    results = vector_store.similarity_search_with_score(
        query=query,
        k=10,
        filter=models.Filter(must=must),
    )

    threshold_score = 0.8
    min_results_wanted = 10

    high_quality_docs = [doc for doc, score in results if score >= threshold_score]

    if len(high_quality_docs) >= min_results_wanted:
        final_docs = high_quality_docs
    else:
        final_docs = [doc for doc, _ in results]

    return [
        MessageDocument(
            metadata=MessageMetadata(**message.metadata),
            page_content=message.page_content,
        )
        for message in final_docs
    ]


def search_file_messages_by_case(
    query: str,
    conversation_id: str,
    workspace_id: str,
) -> list[FileMessageDocument]:
    vector_store = get_vector_file_messages_store()

    must = cast(
        list[models.Condition],
        [
            models.FieldCondition(
                key="metadata.conversation_id",
                match=models.MatchValue(value=conversation_id),
            ),
            models.FieldCondition(
                key="metadata.workspace_id",
                match=models.MatchValue(value=workspace_id),
            ),
        ],
    )

    logger.info(
        "Buscando archivos adjuntos de conversación | conversation_id={} workspace_id={} caracteres_pregunta={}",
        conversation_id,
        workspace_id,
        len(query),
    )

    results = vector_store.similarity_search_with_score(
        query=query,
        k=10,
        filter=models.Filter(must=must),
    )

    threshold_score = 0.3
    min_results_wanted = 10

    high_quality_docs = [doc for doc, score in results if score >= threshold_score]

    if len(high_quality_docs) >= min_results_wanted:
        final_docs = high_quality_docs
    else:
        final_docs = [doc for doc, _ in results]

    logger.info(
        "Archivos adjuntos encontrados para contexto | conversation_id={} total={}",
        conversation_id,
        len(final_docs),
    )

    return [
        FileMessageDocument(
            metadata=FileMessageMetadata(**doc.metadata),
            page_content=doc.page_content,
        )
        for doc in final_docs
    ]
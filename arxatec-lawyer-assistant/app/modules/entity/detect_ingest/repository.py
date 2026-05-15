from typing import TypedDict

import httpx
from loguru import logger

from app.config.env import env
from app.utils.ingest_cleaning.service import EntitySyncPayload


class DetectSyncEntitiesPayload(TypedDict, total=False):
    file_id: str
    entities: list[EntitySyncPayload]


async def sync_entities_to_arxatec_service(
    *,
    case_id: str,
    entities: list[EntitySyncPayload],
    file_id: str | None = None,
) -> None:
    if not env.arxatec_service_url:
        raise RuntimeError("ARXATEC_SERVICE_URL no configurado")
    if not env.assistant_sync_token:
        raise RuntimeError("ASSISTANT_SYNC_TOKEN no configurado")

    url = f"{env.arxatec_service_url}/api/v1/cases/entities/{case_id}/detect-sync"

    payload: DetectSyncEntitiesPayload = {"entities": entities}
    if file_id:
        payload["file_id"] = file_id

    headers = {
        "Content-Type": "application/json",
        "x-assistant-token": env.assistant_sync_token.get_secret_value(),
    }

    async with httpx.AsyncClient(timeout=20) as client:
        res = await client.post(url, json=payload, headers=headers)

    if res.status_code >= 400:
        body_preview = (res.text or "")[:500]
        logger.warning(
            "detect-sync entities failed ({}) case_id={} file_id={} body={!r}",
            res.status_code,
            case_id,
            file_id,
            body_preview,
        )
        raise RuntimeError(
            f"detect-sync entities falló: {res.status_code} - {body_preview!r}"
        )

from __future__ import annotations

import jwt
from fastapi import Depends, HTTPException, Header, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config.env import env
from app.modules.users.login.service import decode_access_token

_bearer = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> str:
    """Validate the JWT and return the username (subject).

    Use as a FastAPI dependency on any endpoint that requires authentication.
    """
    try:
        return decode_access_token(credentials.credentials)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")


def verify_assistant_token(x_assistant_token: str = Header(...)) -> str:
    """
    Valida el token de servidor a servidor (M2M) proveniente de Node.js.
    Úsalo como dependencia en endpoints que solo el backend de Node debería consumir.
    """
    if not env.assistant_sync_token:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ASSISTANT_SYNC_TOKEN no está configurado en el entorno de Python."
        )

    expected_token = env.assistant_sync_token.get_secret_value()

    if x_assistant_token != expected_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El x-assistant-token proporcionado es inválido."
        )

    # Retornamos un string que identifica que quien hizo la petición fue el servicio de Node
    return "arxatec_node_service"
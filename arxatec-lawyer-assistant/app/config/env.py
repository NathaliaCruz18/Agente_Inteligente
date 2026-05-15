from pydantic import SecretStr
from pydantic_settings import BaseSettings

class Env(BaseSettings):
    aws_bucket_name: str | None = None
    aws_bucket_region: str | None = None
    aws_key_access: SecretStr | None = None
    aws_key_access_secret: SecretStr | None = None

    deepseek_api_key: SecretStr | None = None
    openai_api_key: SecretStr | None = None
    groq_api_key: SecretStr | None = None
    voyage_api_key: SecretStr | None = None
    cohere_api_key: SecretStr | None = None

    assistant_sync_token: SecretStr | None = None
    arxatec_service_url: str | None = None
    qdrant_url: str | None = None
    
    lightrag_working_dir: str = "/tmp/lightrag_legal_docs"
    neo4j_uri: str | None = None
    neo4j_username: str | None = None
    neo4j_password: SecretStr | None = None
    database_url: str | None = None
    cors_allowed_origins: str = "http://localhost:3000,http://localhost:5173"

    admin_secret: SecretStr = SecretStr("pelota123")

    jwt_secret: SecretStr
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 60

    log_level: str = "INFO"

    class Config:
        env_file = ".env"

env = Env()
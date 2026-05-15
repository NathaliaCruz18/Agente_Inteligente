# CLAUDE.md

**Arxatec Lawyer Assistant** es un microservicio Python (FastAPI) de **RAG**: ingiere documentos y mensajes desde S3, extrae y trocea texto, genera embeddings y consulta **Qdrant** antes de generar respuestas con LLM (p. ej. LangChain, DeepSeek/OpenAI según configuración). Está pensado para ser consumido por **arxatec-lawyer-service** u otros backends, no como sustituto de la API principal.

La lógica vive en slices bajo `app/modules/` y el almacenamiento vectorial versionado en `app/storage/`. Referencia técnica en `docs/ARCHITECTURE.md` y `docs/API.md`. Para reglas estrictas de implementación y calidad, ver **`AGENTS.md`** en esta raíz.

# Tejido de conocimiento legal (Qdrant)

## Estado actual (código)
Colecciones registradas: **files**, **file_messages**, **messages** (`arxatec-lawyer-assistant/app/storage/registry.py`).

## Dirección
Ingesta masiva (leyes, jurisprudencia, doctrina, plantillas, etc.) como **nuevas colecciones versionadas** bajo `app/storage/<dominio>/v1/` siguiendo el patrón descrito en `arxatec-lawyer-assistant/docs/ARCHITECTURE.md`.

## Runtime agente
Responsable de **orquestar** consultas multi-colección; la **materialización** de vectores y metadatos permanece en el assistant.

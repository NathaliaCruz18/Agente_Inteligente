# Tiempo de ejecución del razonamiento legal

## Dónde vive hoy el razonamiento
- **Generación con contexto RAG**: `arxatec-lawyer-assistant` (`POST /assistant/query`, streaming SSE).
- **Orquestación previa y post**: `arxatec-lawyer-service` (`sse_stream.service.ts` construye el body hacia el assistant, persiste mensajes, créditos).

## Objetivo del runtime agente
Centralizar en `@arxatec/agent-runtime` las fases **planificar → clasificar → recuperar → razonar → proponer parches → esperar aprobación**, llamando al assistant solo con payloads auditables.

## Regla de grounding
Toda salida debe poder enlazar a **hits de Qdrant** (evento `search_legal_documents` ya propagado en SSE hacia el cliente web — mismo patrón para Word).

## Sin duplicar
No reimplementar `buildQuery` / `streamAssistantQueryAndSave`; en Fase 2 el runtime debe **componer** esas piezas o invocarlas tras clasificación de intención.

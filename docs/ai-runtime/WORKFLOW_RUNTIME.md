# Workflow runtime

## Patrones existentes en el monorepo
- **Largo plazo / progreso**: BullMQ worker de procesamiento de archivos + emisión Socket.IO (`file_processing`).
- **Corto plazo / streaming**: SSE del asistente en `assistant/messages`.

## Uso para el agente legal
- Runs **cortos**: HTTP + SSE (misma ruta de mensajes o extensión controlada por runtime).
- Runs **largos**: encolar job BullMQ con `AgentRunJobPayload` (contrato en `arxatec-agent-runtime`) y notificar por Socket.IO.

## No duplicar
Misma infra Redis/BullMQ/Socket ya configurada en `arxatec-lawyer-service`.

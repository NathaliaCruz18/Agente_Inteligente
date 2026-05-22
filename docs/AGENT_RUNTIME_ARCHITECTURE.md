# Arxatec — Arquitectura del agente legal autónomo

## Análisis del ecosistema (estado actual)

### arxatec-lawyer-platform
- SPA Vite/React; `sendAssistantMessage` → `POST /api/v1/:workspace/assistant/messages` (fetch + SSE).
- JWT en `localStorage.TOKEN_AUTH`; workspace en path.
- Casos: `GET /:workspace/cases/manage`.

### arxatec-lawyer-service
- API Express + Prisma; proxy SSE a `ASSISTANT_API_URL/assistant/query`.
- Modelos: `assistant_conversations`, `assistant_messages`, `assistant_message_references`.
- Créditos AI, workspace access, ingest a assistant vía axios.

### arxatec-lawyer-assistant
- FastAPI; RAG Qdrant + LightRAG; streaming `/assistant/query`.

### arxatec-word-agent
- Office Add-in; mismo endpoint de mensajes; contexto Word en `__ARXATEC_WORD_CONTEXT__`.

### arxatec-agent-runtime (v1.0)
- Orquestador autónomo: plan → retrieve → tools → reason → reflect → stream RAG → persist.

## Flujo autónomo

```mermaid
sequenceDiagram
  participant UI as Platform / Word
  participant LS as lawyer-service
  participant RT as agent-runtime
  participant PY as lawyer-assistant

  UI->>LS: POST assistant/messages (JWT)
  LS->>RT: executeTurn (si AGENT_RUNTIME_ENABLED)
  RT->>RT: plan + tools + memory
  RT->>PY: streamQuery SSE
  PY-->>RT: message/status/done
  RT-->>LS: SSE proxy + agent_decision_graph
  LS-->>UI: SSE
  LS->>LS: Prisma persist
```

## Activación

```env
AGENT_RUNTIME_ENABLED=true
OPENAI_API_KEY=sk-...
ASSISTANT_API_URL=http://127.0.0.1:8000
```

Rebuild: `cd arxatec-agent-runtime && npm run build`

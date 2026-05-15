# @arxatec/agent-runtime

Runtime de orquestación legal **agéntico** (TypeScript). **Fase 1**: contratos Zod, DTO, adaptadores stub, carpetas modulares y composición mínima (`createAgentRuntimeShell`).

## Integración prevista

- Consumidor principal: **`arxatec-lawyer-service`** (no sustituye rutas SSE/Socket.IO existentes; las extiende).
- Inteligencia retrieval: **`arxatec-lawyer-assistant`** vía `AssistantPort` (stub hasta Fase 4).

## Build

```bash
npm install
npm run build
```

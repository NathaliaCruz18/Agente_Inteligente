# @arxatec/agent-runtime

Runtime de orquestación **legal agéntico autónomo** para el ecosistema Arxatec.

## Capacidades

- Planificación de tareas (`PlannerEngine`)
- Bucle de razonamiento con reflexión y reintentos (`ReasoningLoop`)
- Registro y ejecución de herramientas jurídicas (`ToolRegistry`)
- Workflows: revisión contractual, investigación jurídica, borradores
- Memoria episódica y vectorial (`EpisodicMemoryStore`, `VectorMemoryStore`)
- Pipeline de recuperación legal (`LegalRetrievalPipeline`)
- Orquestación multi-agente (`MultiAgentOrchestrator`)
- Cola de trabajos in-process (`InMemoryJobQueue`)
- Bus de eventos de dominio (`EventBus`)
- Adaptadores HTTP hacia `arxatec-lawyer-assistant` y `arxatec-lawyer-service`
- Adaptador Prisma (`createPrismaPersistenceAdapter`)
- SSE: `agent_decision_graph`, `agent_patch_plan`, eventos estándar del asistente
- OpenAI: planificación, síntesis y reflexión (opcional vía `OPENAI_API_KEY`)

## Bootstrap

```typescript
import { bootstrapAgentRuntime } from '@arxatec/agent-runtime';

const runtime = bootstrapAgentRuntime({
  config: { mode: 'in-process', startQueueWorkers: false },
});

await runtime.executeTurn(
  {
    workspaceId: '...',
    userId: '...',
    conversationId: '...',
    message: 'Revisa riesgos de este contrato',
    role: 'lawyer',
    caseId: 'optional',
    wordContext: { version: '1', instruction: '...' },
  },
  async (event) => {
    // reenviar SSE al cliente (Word / platform)
  },
);
```

## Integración lawyer-service

```bash
# .env
AGENT_RUNTIME_ENABLED=true
```

```typescript
import { executeAgentTurnWithRuntime, isAgentRuntimeEnabled } from '../../infrastructure/agent_runtime';
```

Ver `src/infrastructure/agent_runtime/index.ts`.

## Variables de entorno

Copiar `.env.example` → `.env`.

## Build

```bash
npm install
npm run build
```

## Tests

```bash
npm run test
```

## Arquitectura de capas

| Capa | Proyecto |
|------|----------|
| UI Word | `arxatec-word-agent` |
| UI Web | `arxatec-lawyer-platform` |
| API + Prisma + JWT | `arxatec-lawyer-service` |
| **Orquestación agéntica** | **`arxatec-agent-runtime`** |
| RAG / LLM streaming | `arxatec-lawyer-assistant` |

# Tiempo de ejecución del agente (`arxatec-agent-runtime`)

## Ubicación
Paquete TypeScript en la raíz del monorepo: `arxatec-agent-runtime/`.

## Fase 1 entregada
- `package.json`, `tsconfig.json`, `README.md`
- `src/contracts/`: parches legales, contexto Word, sobre `AgentRun`, puertos `LawyerServicePort` / `AssistantPort`, tipos SSE/BullMQ (`SseOutboundEvent`, `AgentRunJobPayload`)
- `src/dto/`, `src/adapters/*.stub.ts`, `src/runtime/composition.ts` (`createAgentRuntimeShell`)
- Módulos directorio con `index.ts` (marcadores de fase) para planner, orquestación, workflows, retrieval, etc.

## Integración obligatoria (sin duplicar)
- **No** reimplementar colas ni Socket.IO server: el runtime se **inyecta** desde `arxatec-lawyer-service`.
- **No** conectar a Qdrant desde Node por defecto: delegación a `arxatec-lawyer-assistant` vía `AssistantPort`.

## Fases siguientes (resumen)
- Fase 2: orquestación, máquina de estados, contratos BullMQ/Socket/SSE conectados a código real.
- Fase 3–7: ver `IMPLEMENTACION_ROADMAP.md`.

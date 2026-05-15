# Arquitectura actual del monorepo (verificada en código)

Este documento se basa únicamente en el análisis del repositorio **Arxatec** (servicios y rutas leídas en el workspace).

## Paquetes y responsabilidades

| Paquete | Función | Tecnologías observadas |
|---------|---------|-------------------------|
| `arxatec-lawyer-service` | API SaaS, auth, workspaces, puente al asistente legal, colas, tiempo real | Express 5, TypeScript, Prisma, **BullMQ**, **Socket.IO**, Redis, Zod, JWT |
| `arxatec-lawyer-assistant` | Microservicio RAG / asistente, Qdrant, streaming | **FastAPI**, **Qdrant** (`QdrantClient`), Alembic, S3, LLM/embeddings |
| `arxatec-word-agent` | Complemento Word (task pane) | Office.js, React 18, Fluent UI v9, Webpack 5 |
| `arxatec-lawyer-platform` | SPA abogados | Vite, **pnpm** |
| `arxatec-infrastructure` | Infraestructura | (no detallado en esta lectura) |

## Gestores de paquetes

- `arxatec-lawyer-service`: **npm** (`package.json`).
- `arxatec-lawyer-platform`: **pnpm** (`pnpm-lock.yaml`).
- `arxatec-word-agent`: **npm** (plantilla Office).

## APIs y flujos existentes (no duplicar)

### Asistente legal vía Node → Python (SSE)

1. **Cliente** → `POST /api/v1/:workspace_id/assistant/messages` (`src/routes/index.ts` + `src/modules/assistant/index.ts`).
2. **Controlador**: `create.controller.ts` valida con `CreateSchema` (`conversation_id`, `role`, `content`, `case_id` opcional, `existing_file_ids` opcional) + `multer` para archivos.
3. **Servicio**: `create.service.ts` → sin archivos llama `streamAssistantQueryAndSave` en `sse_stream.service.ts`.
4. **Proxy SSE**: `sse_stream.service.ts` hace `fetch` a `${ASSISTANT_API_URL}/assistant/query` (variable `ASSISTANT_API_URL` en `src/config/env/index.ts`) y reescribe eventos SSE al cliente (`Content-Type: text/event-stream`).
5. **Python**: `POST /assistant/query` con `StreamingResponse` (`app/modules/assistant/query/controller.py`).

### Utilidades SSE (Node)

- `src/utils/see/index.ts`: `sseEvent`, `parseSseBlock` — eventos incluyen `message`, `usage`, `done`, `status`, `search_legal_documents`.

### Socket.IO (Node)

- Arranque: `src/server.ts` → `initSocket(server)`.
- Configuración: `src/config/socket/index.ts` — eventos `join_task_channel`, `join_user_channel`, `join_file_processing`, `leave_file_processing`.
- Emisión desde colas: `src/infrastructure/queues/file_processing/helpers/socket/index.ts` (`io.to(room).emit(...)`).

### BullMQ (Node)

- Cola: `fileProcessingQueue` (`src/infrastructure/queues/file_processing/core/queue/index.ts`).
- Worker: `initFileProcessingWorker()` en `server.ts`.
- Opciones de conexión: `src/config/bullmq`.

### Qdrant (Python)

- Cliente global: `app/config/qdrant.py` (`QdrantClient(url=env.qdrant_url)`).
- Colecciones registradas hoy: **files**, **file_messages**, **messages** (`app/storage/registry.py`) — RAG de expediente/mensajería, base para extender el tejido legal.

### Otros endpoints de asistente (referencia real)

- Conversaciones, prompts, créditos, `editor-command`: ver `src/modules/assistant/index.ts`.

## Contextos delimitados

1. **SaaS y datos de negocio**: Prisma, workspaces, planes, créditos IA.
2. **Inteligencia retrieval + LLM**: `arxatec-lawyer-assistant` + Qdrant.
3. **Shell Word**: solo UI + Office.js + clientes de red.

## Puntos de extensión recomendados

- Nuevas rutas bajo `arxatec-lawyer-service` que compongan **`arxatec-agent-runtime`** (librería) sin exponer Qdrant ni FastAPI directamente al add-in.
- Nuevas salas Socket.IO por `runId` de agente (patrón análogo a `workspace:*:file-processing`).
- Nuevas colas BullMQ para runs largos (patrón del worker de archivos).

## Riesgos de acoplamiento

- Add-in → FastAPI directo: **evitar** (salta auth, créditos, políticas de plan en Node).
- Protocolos SSE distintos entre web y Word: unificar con **contratos compartidos** (`arxatec-agent-runtime` + tipos en el add-in).

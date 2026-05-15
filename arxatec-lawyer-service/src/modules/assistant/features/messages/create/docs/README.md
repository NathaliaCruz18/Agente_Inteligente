# Create assistant message

This feature handles **creating a user message** in an assistant conversation, **persisting** it (and optional **file attachments**), **syncing** content to the Python RAG assistant service for retrieval, and **streaming** the assistant’s reply back to the client over **Server-Sent Events (SSE)**.

## HTTP surface

| Item | Value |
|------|--------|
| **Method** | `POST` |
| **Path** | `/api/v1/:workspace_id/assistant/messages` |
| **Auth** | `Authorization: Bearer <JWT>` |
| **Workspace** | `:workspace_id` must match a workspace the user can access (`validateWorkspaceAccess`). |
| **Plan** | Subscription / plan context must be attached (`attachWorkspacePlan`); missing plan yields `403` with message `Plan context required.` |

The router uses `mergeParams: true`, so `:workspace_id` is the same segment used elsewhere under the API.

## Request body

Validated with **Zod** (`CreateSchema`):

| Field | Type | Required | Rules |
|-------|------|----------|--------|
| `conversation_id` | string (UUID) | Yes | Must exist and belong to the workspace. |
| `case_id` | string (UUID) | No | When present, the **first message** in the conversation can enrich the assistant query with case context (client, tasks, notes, events, case metadata). |
| `role` | enum (`ACTOR_TYPE`) | Yes | Role of the message author (e.g. lawyer). |
| `content` | string | Yes | Length `1`–`10000`. |

### Multipart uploads

`multer` is configured with **memory storage** and accepts up to **20** files under the field name **`file`**.

- **Without files**: Send the JSON fields above (ensure the global body parser can populate `req.body` before or alongside multer, as in the rest of the app).
- **With files**: Use `multipart/form-data` with the same fields plus repeated `file` parts.

If **any** files are present, the flow uses the **file upload** path (S3 upload, document module linking, optional transcription, RAG file ingest) before streaming the assistant reply.

## High-level behavior

1. **Plan check** — Fails fast if plan snapshot is missing.
2. **Conversation check** — Ensures `conversation_id` exists for `workspace_id`; otherwise `404` (conversation not found).
3. **Branch**:
   - **With attachments** (`handleMessageWithFiles`): Resolves or creates an assistant folder, enforces **workspace storage quota**, uploads each file to object storage, creates DB file rows, links them to the folder, increments usage, optionally **extracts and stores transcription** text, creates the user message and `assistant_message_files`, calls the assistant HTTP API for **message** and **file-messages** ingest, then streams the chat completion.
   - **Text only** (`saveMessageUser` + `streamAssistantQueryAndSave`): Creates the user message, ingests it to the assistant messages endpoint, then streams the chat completion.

4. **Streaming** — The successful response uses **SSE** (`Content-Type: text/event-stream`) and proxies the upstream assistant `/assistant/query` stream, parsing SSE blocks and re-emitting events to the client.

## First message vs follow-up

For **streaming**, the service checks whether the turn is still the **opening** of the thread: `assistant_messages` count is `<= 1` **after** the current user message exists (text-only and file flows both persist the user message before streaming).

- **Opening turn**: Builds a **rich query** via `buildAssistantQueryPayload` (lawyer profile from DB; if `case_id` is present, also client, tasks, notes, calendar events, and case detail with human-readable enum labels).
- **Subsequent turns**: Builds a **simple query** only (`question`, `conversation_id`, `workspace_id`, default provider/model). **`case_id` and case context are not re-sent** on those turns; the assistant is expected to rely on conversation history and RAG state.

## SSE events (client contract)

The stream relays assistant events. Clients should handle at least:

| Event | Meaning |
|-------|--------|
| `message` | Token or chunk of the assistant’s natural-language answer (data appended server-side for persistence). |
| `status` | Optional progress / status string from the assistant. |
| `usage` | JSON payload with provider, model, and token usage; used for **AI usage metering** (`recordAiUsage`) when the stream completes with `done`. |
| `done` | Marks end of generation (payload e.g. `[DONE]`). |
| `error` | Error message; connection may end after this (including when an exception occurs after headers were already sent). |

### Client disconnect / abort

If the client closes the connection mid-stream, the server **aborts** the upstream fetch. If partial assistant text was already received, it attempts to **persist a partial assistant message** (best-effort, logged on failure). Usage recording follows the normal completion path when applicable.

## Persistence and integrations

| Concern | Where |
|---------|--------|
| Assistant messages (Postgres) | `message.repository.ts` |
| Conversation validation & folders | `conversation.repository.ts` |
| Case context for first-turn prompt | `case_context.repository.ts` |
| Assistant microservice (RAG ingest) | `axiosAssistantInstance` — `/messages/ingest`, `/file-messages/ingest` |
| Assistant streaming completion | `fetch` to `${ASSISTANT_API_URL}/assistant/query` (undici) |
| File storage & documents module | Upload pipeline and folder linkage (see `file_upload.service.ts`) |

## Error handling

- If **headers are not yet sent**, many failures surface as **`500`** with a **plain-text** body (message from `Error.message`).
- If **SSE headers were already sent**, errors are written as an **`error`** SSE event and the response is ended.
- Upstream assistant errors use the **HTTP status** from the assistant when headers are not sent.

## Module layout (reference)

```
create/
├── data/
│   ├── conversation.repository.ts
│   ├── message.repository.ts
│   └── case_context.repository.ts
├── domain/
│   ├── create.schema.ts
│   └── create.payload.ts
├── presentation/
│   ├── create.routes.ts
│   ├── create.controller.ts
│   ├── create.service.ts          # orchestration only
│   ├── file_upload.service.ts
│   ├── message_ingest.service.ts
│   ├── query_builder.service.ts
│   └── sse_stream.service.ts
├── utils/
│   └── index.ts                   # buildAssistantQueryPayload
└── docs/
    └── README.md                  # this file
```

This split follows the service’s **slice** conventions: `presentation` for HTTP and orchestration, `data` for Prisma access, `domain` for validation/types, `utils` for pure mapping helpers.

## Related documentation

- Service-wide API overview: `docs/API.md` (if the assistant routes are listed there, keep paths in sync).
- Environment for assistant URL and keys: `docs/ENV.md`.

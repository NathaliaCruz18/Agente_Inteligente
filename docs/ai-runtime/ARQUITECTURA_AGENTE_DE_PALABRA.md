# Arquitectura del agente Word (`arxatec-word-agent`)

## Rol
Interfaz **operativa legal** en Word: chat enterprise, timeline, fuentes, parches y aprobaciones. **Sin** razonamiento jurídico ni Qdrant en el cliente.

## Entradas Webpack (no modificar)
- `taskpane` → `src/taskpane/index.tsx` + `taskpane.html`
- `commands` → `src/commands/commands.ts`

## Transporte hacia backend real
- **SSE**: `POST /api/v1/:workspace_id/assistant/messages` (mismo contrato que la web: `text/event-stream`, eventos `message`, `status`, `search_legal_documents`, `usage`, `done` — ver `arxatec-lawyer-service/src/utils/see/index.ts`).
- **Socket.IO**: mismo host que la API; eventos existentes `join_user_channel`, `join_file_processing`, etc. (`src/config/socket/index.ts`).

## Configuración
Variables de entorno inyectadas en build (Webpack `EnvironmentPlugin`):
- `ARXATEC_LAWYER_API_BASE_URL` — origen del API (ej. `https://api...`).
- `ARXATEC_WORKSPACE_ID`, `ARXATEC_CONVERSATION_ID`, `ARXATEC_ACCESS_TOKEN`, `ARXATEC_USER_ID` — valores de desarrollo; en producción sustituir por SSO / diálogo seguro.

## Módulos nuevos bajo `src/`
`office/`, `streaming/`, `sockets/`, `services/`, `state/`, `hooks/`, `contracts/` (tipos), `patches/`, `timeline/`, `citations/`, `approvals/`, `risks/`, `decisions/`, `auth/`, `tracked-changes/`, `comments/`, `types/`, `runtime/`, `workflows/`, `reasoning/`.

## Contratos compartidos
Importación tipada desde `@arxatec/agent-runtime/...` (alias a `../arxatec-agent-runtime/src`) para parches y contexto Word.

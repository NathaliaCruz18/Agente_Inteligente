# Evolución: Legal AI Agent en Word (Arxatec)

## Mapa del ecosistema

| Proyecto | Mantener | Evolucionar | Eliminar |
|----------|----------|-------------|----------|
| lawyer-platform | Chat SSE, casos, JWT | Reutilizar UI patterns para web agent | — |
| lawyer-service | Prisma, auth, proxy SSE | `AGENT_RUNTIME_ENABLED`, rutas historial | fetch directo sin runtime (opcional) |
| lawyer-assistant | Qdrant, LightRAG, `/assistant/query` | RAG híbrido, rerank, citations | — |
| **agent-runtime** | Contratos Zod | **Cerebro**: planner→executor→verifier | Stubs vacíos |
| **word-agent** | Office.js, webpack | **Chat agéntico + parches + Word.apply** | Sidebar timeline/patches |

## Arquitectura objetivo

```
Word (Office.js)  →  lawyer-service (JWT)  →  agent-runtime  →  lawyer-assistant (RAG)
        ↑                      │                      │
   apply patch            persist conv           patch plan SSE
```

## Implementado en esta iteración

### Prioridad 1 — Parches + aprobación + Word real
- `LegalPatchCard` (diff verde/rojo/amarillo)
- `applyLegalPatchToDocument()` — `Word.run` + `insertText` / `clear`
- Botones aceptar/rechazar por parche
- **Aplicar ediciones (N)** — batch de aceptados

### Prioridad 2 — Timeline inline en el chat
- Sin panel lateral: un solo feed
- Eventos `agent_timeline_step` en SSE
- UI `[✓] [~] [!]` estilo Copilot

### Prioridad 3 — Runtime
- `generateLegalPatchPlan`, `emitTimelineFlow`, `emitPatchPlanFromWordContext`
- Orquestador emite timeline + parches cuando hay `wordContext`

## Activación

```env
# lawyer-service
AGENT_RUNTIME_ENABLED=true

# word-agent .env (sin cambios de URL)
ARXATEC_LAWYER_API_BASE_URL=https://localhost:3000
```

```bash
cd arxatec-agent-runtime && npm run build
cd arxatec-word-agent && npm run dev-server
```

## Roadmap (siguiente sprint)

1. **P4 RAG**: rerank + metadata en lawyer-assistant; citations en `agent_patch_item`
2. **P5 Historial**: reutilizar `assistant/conversations` en word-agent (lista lateral colapsable)
3. **P6 UX**: tema dark, animaciones, modelo Pro dropdown
4. **Kafka**: publicar `DomainEvent` desde runtime a topic `agent.runs`
5. **Tracked changes**: `Word.ChangeTrackingMode` al aplicar parches

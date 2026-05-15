# Explicabilidad (runtime)

## Superficies
Pasos de razonamiento ordenados, fuentes con citas, nivel de confianza, riesgos detectados y justificación jurídica breve.

## Contratos
`ExplainabilityBundleSchema` en `arxatec-agent-runtime/src/contracts/agent-run.ts`.

## Relación con SSE
Los eventos `status` y `search_legal_documents` ya dan trazabilidad parcial; el bundle completo se añadirá cuando el runtime emita `agent_decision_graph` (Fase 5).

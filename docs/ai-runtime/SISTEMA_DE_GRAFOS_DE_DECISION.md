# Sistema de grafos de decisión

## Definición
Grafo dirigido (o capas ordenadas) que representa: intención, tipo de tarea, jurisdicción, herramientas, retrieval, riesgos, confianza y parches propuestos.

## Transporte
- Opción A: evento SSE dedicado (p. ej. `agent_decision_graph`) — tipo ya reservado en `contracts/integration.ts` como extensión compatible con `sseEvent`.
- Opción B: mensaje Socket.IO por nodo completado (reutilizar patrón de salas por workspace).

## UI Word
Paneles `decisions/` + `timeline/` consumen el mismo JSON que la web si se unifica contrato.

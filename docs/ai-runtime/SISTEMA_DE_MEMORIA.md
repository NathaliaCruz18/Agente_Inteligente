# Sistema de memoria

## Capas
1. **Vectorial (Qdrant)**: corpus legal + corpus de caso (colecciones actuales y futuras).
2. **Transaccional (Prisma)**: conversaciones, mensajes, metadatos de documentos.
3. **Scratchpad del run**: estado efímero (Redis o payload de job) gestionado por `arxatec-agent-runtime` en fases posteriores.

## Promoción
Solo material aprobado por humano debería promoverse a memoria durable de firma (política futura).

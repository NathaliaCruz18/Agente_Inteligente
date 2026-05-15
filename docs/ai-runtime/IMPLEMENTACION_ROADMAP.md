# Hoja de ruta de implementación

| Fase | Entregables |
|------|-------------|
| **1** | Documentación `/docs/ai-runtime/*`, paquete `@arxatec/agent-runtime` (contratos, DTO, adaptadores stub, árbol modular), UI base Word + clientes SSE/Socket + captura Office.js |
| **2** | Orquestación conectada a `lawyer-service`, máquina de estados del run, contratos BullMQ/Socket ampliados sin romper cola de archivos |
| **3** | Parches en Word (apply), diff visual, tracked changes/comments enriquecidos |
| **4** | Retrieval multi-colección en assistant, nuevas colecciones Qdrant, rerank |
| **5** | Explainability runtime, grafo de decisión en stream, aprobaciones y auditoría persistida |
| **6** | Tejido legal completo, grafos semánticos y memoria legal avanzada |
| **7** | Workflows autónomos, planner multi-paso, multi-agente |

Todas las fases deben **extender** rutas y utilidades existentes (SSE, Socket.IO, BullMQ, Prisma).

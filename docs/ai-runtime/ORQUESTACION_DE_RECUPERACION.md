# Orquestación de recuperación

## Principios
Multi-consulta, multi-colección, rerank, empaquetado contextual con citas.

## Ubicación de la lógica pesada
**`arxatec-lawyer-assistant`** (cercano a Qdrant y embeddings). El runtime TypeScript formula **planes de retrieval** y consume resultados estructurados vía `AssistantPort`.

## Sin duplicar
No segundo cliente Qdrant en Node salvo necesidad operativa explícita; preferir HTTP interno al assistant.

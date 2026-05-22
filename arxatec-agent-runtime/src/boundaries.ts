/**
 * Límites de responsabilidad entre capas:
 * - Word: solo UI + Office.js + transporte.
 * - lawyer-service: auth, créditos, persistencia SaaS, Socket.IO.
 * - agent-runtime: orquestación, estado del run, contratos.
 * - lawyer-assistant: Qdrant, RAG, LLM.
 */
/** Versión del contrato de límites entre capas del ecosistema Arxatec. */
export const RUNTIME_BOUNDARY_VERSION = '2';

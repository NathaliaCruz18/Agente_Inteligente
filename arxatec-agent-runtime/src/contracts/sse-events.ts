/** Contrato SSE alineado a lawyer-service `sseEvent` + extensiones de agente. */
export type SseOutboundEvent =
  | { event: 'message'; data: string }
  | { event: 'status'; data: string }
  | { event: 'search_legal_documents'; data: string }
  | { event: 'usage'; data: string }
  | { event: 'done'; data: string }
  | { event: 'error'; data: string }
  | { event: 'agent_decision_graph'; data: string }
  | { event: 'agent_patch_plan'; data: string }
  | { event: 'agent_timeline_step'; data: string }
  | { event: 'agent_patch_item'; data: string }
  | { event: 'agent_execution_summary'; data: string };

export function formatSseBlock(event: SseOutboundEvent): string {
  return `event: ${event.event}\ndata: ${event.data}\n\n`;
}

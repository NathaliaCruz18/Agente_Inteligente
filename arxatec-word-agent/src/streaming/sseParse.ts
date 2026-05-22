/**
 * Compatible con `parseSseBlock` del lawyer-service (`src/utils/see/index.ts`).
 * Mantiene el mismo contrato de eventos SSE del asistente.
 */
export type ParsedSseEvent =
  | { event: "message"; data: string }
  | { event: "usage"; data: string }
  | { event: "done"; data: string }
  | { event: "status"; data: string }
  | { event: "search_legal_documents"; data: string }
  | { event: "error"; data: string }
  | { event: "agent_decision_graph"; data: string }
  | { event: "agent_patch_plan"; data: string }
  | { event: "agent_timeline_step"; data: string }
  | { event: "agent_patch_item"; data: string }
  | { event: "agent_execution_summary"; data: string }
  | null;

export function parseSseBlock(block: string): ParsedSseEvent {
  const lines = block.split("\n").map((line) => line.replace(/\r$/, ""));
  if (lines.every((line) => line.length === 0)) {
    return null;
  }

  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
      continue;
    }
    if (line.startsWith("data:")) {
      let value = line.slice(5);
      if (value.startsWith(" ")) {
        value = value.slice(1);
      }
      dataLines.push(value);
    }
  }

  const data = dataLines.join("\n");

  if (eventName === "usage") return { event: "usage", data };
  if (eventName === "done") return { event: "done", data };
  if (eventName === "status") return { event: "status", data };
  if (eventName === "search_legal_documents") return { event: "search_legal_documents", data };
  if (eventName === "error") return { event: "error", data };
  if (eventName === "agent_decision_graph") return { event: "agent_decision_graph", data };
  if (eventName === "agent_patch_plan") return { event: "agent_patch_plan", data };
  if (eventName === "agent_timeline_step") return { event: "agent_timeline_step", data };
  if (eventName === "agent_patch_item") return { event: "agent_patch_item", data };
  if (eventName === "agent_execution_summary") return { event: "agent_execution_summary", data };

  return { event: "message", data };
}

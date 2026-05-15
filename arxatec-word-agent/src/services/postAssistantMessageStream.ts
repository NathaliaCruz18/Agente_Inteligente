import { parseSseBlock, type ParsedSseEvent } from "../streaming/sseParse";

export type AssistantStreamCallbacks = {
  onEvent: (event: ParsedSseEvent) => void;
};

/**
 * POST real documentado: `/api/v1/:workspace_id/assistant/messages`
 * (`create.routes.ts` + `CreateSchema`: conversation_id, role, content).
 */
export async function postAssistantMessageStream(params: {
  apiBaseUrl: string;
  workspaceId: string;
  accessToken: string;
  conversationId: string;
  caseId?: string;
  userMessage: string;
  wordContextJson: string;
  callbacks: AssistantStreamCallbacks;
  signal?: AbortSignal;
}): Promise<void> {
  const url = `${params.apiBaseUrl.replace(/\/+$/, "")}/api/v1/${params.workspaceId}/assistant/messages`;
  const content = `${params.userMessage}\n\n__ARXATEC_WORD_CONTEXT__\n${params.wordContextJson}`;

  const form = new FormData();
  form.set("conversation_id", params.conversationId);
  form.set("role", "lawyer");
  form.set("content", content);
  if (params.caseId) {
    form.set("case_id", params.caseId);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
    },
    body: form,
    signal: params.signal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`assistant/messages HTTP ${response.status} ${errText}`.trim());
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("La respuesta del asistente no incluye cuerpo legible (stream).");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separator: number;
    while ((separator = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, separator);
      buffer = buffer.slice(separator + 2);
      const parsed = parseSseBlock(block);
      if (parsed) {
        params.callbacks.onEvent(parsed);
      }
    }
  }
}

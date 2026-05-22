import { buildWorkspaceApiPath } from "../config/apiUrls";
import { lawyerApiFetch, parseLawyerApiJson } from "./lawyerApiFetch";

const PLACEHOLDER_CONVERSATION_IDS = new Set(["", "test-conversation", "new", "new-conversation"]);

export function needsNewAssistantConversation(conversationId: string): boolean {
  const normalized = conversationId.trim().toLowerCase();
  return PLACEHOLDER_CONVERSATION_IDS.has(normalized) || normalized.startsWith("new-");
}

/** POST /api/v1/:workspace_id/assistant/conversations (igual que lawyer-platform). */
export async function createAssistantConversation(params: {
  apiBaseUrl: string;
  workspaceId: string;
  accessToken: string;
  title?: string;
}): Promise<{ id: string }> {
  const url = buildWorkspaceApiPath(
    params.apiBaseUrl,
    params.workspaceId,
    "/assistant/conversations",
  );
  const response = await lawyerApiFetch(url, {
    method: "POST",
    accessToken: params.accessToken,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: params.title ?? "Word · consulta jurídica" }),
  });
  return parseLawyerApiJson<{ id: string }>(response);
}

export async function ensureAssistantConversationId(params: {
  apiBaseUrl: string;
  workspaceId: string;
  accessToken: string;
  conversationId: string;
}): Promise<string> {
  if (!needsNewAssistantConversation(params.conversationId)) {
    return params.conversationId;
  }
  const created = await createAssistantConversation(params);
  console.debug("[arxatec-word-agent] conversation created", created.id);
  return created.id;
}

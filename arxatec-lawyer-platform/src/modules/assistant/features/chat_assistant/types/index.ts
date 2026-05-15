import type { sendAssistantMessageSchema } from "../schemas";
import type z from "zod";

export type SendAssistantMessageRequest = z.infer<
  typeof sendAssistantMessageSchema
>;

export interface GetConversationResponse {
  id: string;
  title: string | null;
  is_draft: boolean;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationSearchMatchItem {
  message_id: string;
  content: string;
  role: string;
  created_at: string;
}

export interface ConversationSearchResultItem {
  conversation_id: string;
  title: string | null;
  updated_at: string;
  matches: ConversationSearchMatchItem[];
}

export interface ImprovePromptItem {
  question: string;
  /** Opciones sugeridas que el usuario puede elegir para cada pregunta. */
  answers: string[];
}

export interface ImprovePromptResponse {
  items: ImprovePromptItem[];
}

/** Respuesta de `POST …/assistant/prompt/refine-with-answers`. */
export interface RefineWithAnswersResponse {
  query: string;
}

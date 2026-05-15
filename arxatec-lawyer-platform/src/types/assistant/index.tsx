export const ASSISTANT_ACTOR = {
  ASSISTANT: "assistant",
  LAWYER: "lawyer",
} as const;

export type AssistantActor =
  | typeof ASSISTANT_ACTOR.ASSISTANT
  | typeof ASSISTANT_ACTOR.LAWYER;

export interface AssistantMessageFile {
  id?: string;
  file_id?: string;
  added_at?: Date | string;
  local_file?: File;
  file: {
    id?: string;
    name: string;
    key?: string;
    mime_type: string | null;
    size: number | null;
  };
}

export interface AssistantMessageReference {
  id: string;
  sort_order: number;
  file_key: string | null;
  title_reference: string | null;
  created_at: string;
}

export interface AssistantMessage {
  id: string;
  case_id?: string | null;
  content: string;
  sent_by: AssistantActor;
  created_at: Date;
  message_files?: AssistantMessageFile[];
  message_references?: AssistantMessageReference[];
}
export interface MessageResponse {
  case_id: string | null;
  content: string;
  created_at: string;
  id: string;
  role: AssistantActor;
  message_files?: AssistantMessageFile[];
  message_references?: AssistantMessageReference[];
}

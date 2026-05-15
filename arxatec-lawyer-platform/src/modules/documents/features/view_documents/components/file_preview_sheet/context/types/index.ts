export type AssistantState = boolean | null;

export interface FilePreviewAssistantContextValue {
  assistant: AssistantState;
  setAssistant: (assistant: AssistantState) => void;
}


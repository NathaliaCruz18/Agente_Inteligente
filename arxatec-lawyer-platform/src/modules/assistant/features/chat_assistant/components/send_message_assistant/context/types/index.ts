import type { UseFormRegisterReturn, useForm } from "react-hook-form";
import type { Dispatch, SetStateAction } from "react";
import type { SendAssistantMessageRequest } from "../../../../types";

export interface AssistantWorkspaceFileRef {
  id: string;
  name: string;
}

export interface SendMessageAssistantContextType {
  onSubmit: (data: SendAssistantMessageRequest) => void;
  handleSubmit: ReturnType<
    typeof useForm<SendAssistantMessageRequest>
  >["handleSubmit"];
  register: UseFormRegisterReturn<"content">;
  errors: { content?: { message?: string } };
  isPending: boolean;
  onFocus: boolean;
  setOnFocus: (focus: boolean) => void;
  selectedCaseId: string | null;
  setSelectedCaseId: (caseId: string | null) => void;
  selectedFiles: File[];
  setSelectedFiles: Dispatch<SetStateAction<File[]>>;
  selectedWorkspaceFiles: AssistantWorkspaceFileRef[];
  setSelectedWorkspaceFiles: Dispatch<SetStateAction<AssistantWorkspaceFileRef[]>>;
  prepareWorkspaceAttachments: () => Promise<{
    conversationId: string;
    folderId: string;
    openSheetInPlace: boolean;
  }>;
  hasContent: boolean;
  setHasContent: (value: boolean) => void;
  getMessageDraft: () => string;
  /** Sustituye el borrador del mensaje (textarea del formulario). */
  setMessageDraft: (text: string) => void;
  onTranscriptionSuccess: (text: string) => void;
  stopGenerating: () => void;
}

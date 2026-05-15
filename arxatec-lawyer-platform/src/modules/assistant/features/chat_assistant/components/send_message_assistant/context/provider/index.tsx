import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sendAssistantMessageSchema } from "../../../../schemas";
import type { SendAssistantMessageRequest } from "../../../../types";
import { useCallback, useState } from "react";
import { useSendMessage } from "../../../../hooks";
import { SendMessageAssistantContext } from "../context";
import { useCreateConversation } from "../../../../hooks/use_create_conversation";

interface Props {
  children: React.ReactNode;
}

export const SendMessageAssistantProvider: React.FC<Props> = ({ children }) => {
  const [onFocus, setOnFocus] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedWorkspaceFiles, setSelectedWorkspaceFiles] = useState<
    { id: string; name: string }[]
  >([]);
  const [hasContent, setHasContent] = useState(false);

  const { prepareWorkspaceAttachmentsSession } = useCreateConversation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<SendAssistantMessageRequest>({
    resolver: zodResolver(sendAssistantMessageSchema),
  });

  const {
    mutate,
    isPending,
    createOptimisticMessages,
    handleError,
    stopGenerating,
  } = useSendMessage();

  const onSubmit = (data: SendAssistantMessageRequest) => {
    const filesSnapshot = [...selectedFiles];
    const workspaceSnapshot = [...selectedWorkspaceFiles];

    const { assistantMessageId } = createOptimisticMessages(
      data.content,
      filesSnapshot,
      workspaceSnapshot,
    );

    reset();
    setHasContent(false);
    setSelectedFiles([]);
    setSelectedWorkspaceFiles([]);

    mutate(
      {
        content: data.content,
        assistantMessageId,
        caseId: selectedCaseId,
        selectedFiles: filesSnapshot,
        existingFileIds: workspaceSnapshot.map((f) => f.id),
      },
      {
        onSuccess: () => {
          setSelectedCaseId(null);
        },
        onError: handleError,
      },
    );
  };

  const onTranscriptionSuccess = (text: string) => {
    setValue("content", text);
    setHasContent(true);
  };

  const getMessageDraft = useCallback(
    () => String(getValues("content") ?? "").trim(),
    [getValues],
  );

  const setMessageDraft = useCallback(
    (text: string) => {
      setValue("content", text);
      setHasContent(text.trim().length > 0);
    },
    [setValue],
  );

  return (
    <SendMessageAssistantContext.Provider
      value={{
        onSubmit,
        handleSubmit,
        register: register("content"),
        errors,
        isPending,
        onFocus,
        setOnFocus,
        selectedCaseId,
        setSelectedCaseId,
        selectedFiles,
        setSelectedFiles,
        selectedWorkspaceFiles,
        setSelectedWorkspaceFiles,
        prepareWorkspaceAttachments: prepareWorkspaceAttachmentsSession,
        hasContent,
        setHasContent,
        getMessageDraft,
        setMessageDraft,
        onTranscriptionSuccess,
        stopGenerating,
      }}
    >
      {children}
    </SendMessageAssistantContext.Provider>
  );
};

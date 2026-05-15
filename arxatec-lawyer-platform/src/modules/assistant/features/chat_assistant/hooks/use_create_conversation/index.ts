import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  createConversation,
  ensureAssistantConversationFolder,
} from "../../services";
import { RouteHelpers } from "@/routes/routes";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { useChatAssistant } from "../../context";
import type { AssistantConversation } from "@/components/layout/assistant/types";

/** Estado de navegación: reabrir importador tras crear conversación desde "nuevo". */
export const ASSISTANT_IMPORT_SHEET_STATE_KEY = "openAssistantImport" as const;

export type AssistantChatLocationState = {
  [ASSISTANT_IMPORT_SHEET_STATE_KEY]?: string;
};

export const useCreateConversation = () => {
  const { workspaceId } = useAssistantParams();
  const { conversationId, moveOptimisticMessages, setConversationId } =
    useChatAssistant();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const registerNewConversationInClient = useCallback(
    (newId: string) => {
      moveOptimisticMessages("nuevo", newId);

      const conversationsKey = ["assistant-conversations", workspaceId] as const;
      const newConversationItem: AssistantConversation = {
        id: newId,
        title: "Nueva consulta",
        is_draft: true,
        folder_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueryData(
        conversationsKey,
        (old?: AssistantConversation[]) => {
          if (!old) return [newConversationItem];
          if (old.some((c) => c.id === newId)) return old;
          return [...old, newConversationItem];
        },
      );

      queryClient.invalidateQueries({ queryKey: conversationsKey });

      setConversationId(newId);
    },
    [moveOptimisticMessages, queryClient, setConversationId, workspaceId],
  );

  const ensureConversation = async (
    currentConversationId: string | null,
  ): Promise<string> => {
    if (currentConversationId) return currentConversationId;

    const newConversation = await createConversation(workspaceId!);
    const newId = newConversation.id;

    registerNewConversationInClient(newId);
    navigate(RouteHelpers.viewAssistantChat(workspaceId!, newId));

    return newId;
  };

  /**
   * Prepara carpeta para "Mis archivos". Si la conversación aún no existe,
   * crea conversación, asegura carpeta y navega pasando `folderId` en
   * `location.state` para abrir el sheet en la vista ya montada (evita
   * setState tras desmontaje).
   */
  const prepareWorkspaceAttachmentsSession = useCallback(async () => {
    if (!workspaceId) {
      throw new Error("Workspace no disponible");
    }

    if (conversationId) {
      const { folder_id } = await ensureAssistantConversationFolder(
        workspaceId,
        conversationId,
      );
      return {
        conversationId,
        folderId: folder_id,
        openSheetInPlace: true as const,
      };
    }

    const { id: newId } = await createConversation(workspaceId);
    registerNewConversationInClient(newId);
    const { folder_id } = await ensureAssistantConversationFolder(
      workspaceId,
      newId,
    );

    navigate(RouteHelpers.viewAssistantChat(workspaceId, newId), {
      state: { [ASSISTANT_IMPORT_SHEET_STATE_KEY]: folder_id } satisfies AssistantChatLocationState,
    });

    return {
      conversationId: newId,
      folderId: folder_id,
      openSheetInPlace: false as const,
    };
  }, [conversationId, navigate, registerNewConversationInClient, workspaceId]);

  return { ensureConversation, prepareWorkspaceAttachmentsSession };
};

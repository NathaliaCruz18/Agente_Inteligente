import type { QueryClient } from "@tanstack/react-query";
import type { MutableRefObject } from "react";
import { useCallback, useEffect, useRef } from "react";
import { deleteContactDraft } from "@/modules/contacts/features/view_contacts/services";
import { CREATE_CONTACT_DRAFT_QUERY_KEY } from "../constants";

interface UseCreateContactSheetDiscardParams {
  isOpen: boolean;
  workspaceId: string | undefined;
  queryClient: QueryClient;
  draftContactIdFromQuery: string | undefined;
  draftContactIdRef: MutableRefObject<string | null>;
  /**
   * Devuelve true si hay cambios sin guardar (p. ej. formulario o campos personalizados) y no se debe eliminar el borrador al cerrar.
   */
  getShouldKeepDraftOnClose: () => boolean;
  onClose: () => void;
}

export function useCreateContactSheetDiscard({
  isOpen,
  workspaceId,
  queryClient,
  draftContactIdFromQuery,
  draftContactIdRef,
  getShouldKeepDraftOnClose,
  onClose,
}: UseCreateContactSheetDiscardParams) {
  const savedRef = useRef(false);
  const leavingWithoutSaveRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      leavingWithoutSaveRef.current = false;
      return;
    }
    if (!leavingWithoutSaveRef.current || !workspaceId) return;
    const lateId = draftContactIdFromQuery;
    if (!lateId) return;
    leavingWithoutSaveRef.current = false;
    void deleteContactDraft(workspaceId, lateId).catch(() => {});
    void queryClient.removeQueries({ queryKey: [CREATE_CONTACT_DRAFT_QUERY_KEY] });
  }, [isOpen, draftContactIdFromQuery, workspaceId, queryClient]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        const shouldDiscard =
          !savedRef.current && !getShouldKeepDraftOnClose();
        const idToDelete = draftContactIdRef.current;
        void queryClient.cancelQueries({
          queryKey: [CREATE_CONTACT_DRAFT_QUERY_KEY],
        });
        leavingWithoutSaveRef.current = shouldDiscard;
        if (shouldDiscard && idToDelete && workspaceId) {
          void deleteContactDraft(workspaceId, idToDelete).catch(() => {});
        }
        savedRef.current = false;
        draftContactIdRef.current = null;
        void queryClient.removeQueries({
          queryKey: [CREATE_CONTACT_DRAFT_QUERY_KEY],
        });
        onClose();
      }
    },
    [
      draftContactIdRef,
      getShouldKeepDraftOnClose,
      onClose,
      queryClient,
      workspaceId,
    ]
  );

  const markSaved = useCallback(() => {
    savedRef.current = true;
  }, []);

  return {
    handleOpenChange,
    markSaved,
  };
}

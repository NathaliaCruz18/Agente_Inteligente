import type { QueryClient } from "@tanstack/react-query";
import type { MutableRefObject } from "react";
import { useCallback, useEffect, useRef } from "react";
import { deleteExpense } from "../../../../services";
import { CREATE_EXPENSE_DRAFT_QUERY_KEY } from "../constants";

interface UseCreateExpenseSheetDiscardParams {
  isOpen: boolean;
  workspaceId: string | undefined;
  queryClient: QueryClient;
  draftExpenseIdFromQuery: string | undefined;
  draftExpenseIdRef: MutableRefObject<string | null>;
  onClose: () => void;
}

export function useCreateExpenseSheetDiscard({
  isOpen,
  workspaceId,
  queryClient,
  draftExpenseIdFromQuery,
  draftExpenseIdRef,
  onClose,
}: UseCreateExpenseSheetDiscardParams) {
  const savedRef = useRef(false);
  const leavingWithoutSaveRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      leavingWithoutSaveRef.current = false;
      return;
    }
    if (!leavingWithoutSaveRef.current || !workspaceId) return;
    const lateId = draftExpenseIdFromQuery;
    if (!lateId) return;
    leavingWithoutSaveRef.current = false;
    void deleteExpense(workspaceId, lateId).catch(() => {});
    void queryClient.removeQueries({
      queryKey: [CREATE_EXPENSE_DRAFT_QUERY_KEY],
    });
  }, [isOpen, draftExpenseIdFromQuery, workspaceId, queryClient]);

  const finalizeClose = useCallback(() => {
    const shouldDiscard = !savedRef.current;
    const idToDelete = draftExpenseIdRef.current;
    void queryClient.cancelQueries({
      queryKey: [CREATE_EXPENSE_DRAFT_QUERY_KEY],
    });
    leavingWithoutSaveRef.current = shouldDiscard;
    if (shouldDiscard && idToDelete && workspaceId) {
      void deleteExpense(workspaceId, idToDelete).catch(() => {});
    }
    savedRef.current = false;
    draftExpenseIdRef.current = null;
    void queryClient.removeQueries({
      queryKey: [CREATE_EXPENSE_DRAFT_QUERY_KEY],
    });
    onClose();
  }, [draftExpenseIdRef, onClose, queryClient, workspaceId]);

  const markSaved = useCallback(() => {
    savedRef.current = true;
  }, []);

  return {
    finalizeClose,
    markSaved,
  };
}

import type { QueryClient } from "@tanstack/react-query";
import type { MutableRefObject } from "react";
import { useCallback, useEffect, useRef } from "react";
import { deleteIncome } from "../../../../services";
import { CREATE_INCOME_DRAFT_QUERY_KEY } from "../constants";

interface UseCreateIncomeSheetDiscardParams {
  isOpen: boolean;
  workspaceId: string | undefined;
  queryClient: QueryClient;
  /** Last known draft `income_id`; used in the effect when the sheet closes. */
  draftIncomeIdFromQuery: string | undefined;
  draftIncomeIdRef: MutableRefObject<string | null>;
  onClose: () => void;
}

export function useCreateIncomeSheetDiscard({
  isOpen,
  workspaceId,
  queryClient,
  draftIncomeIdFromQuery,
  draftIncomeIdRef,
  onClose,
}: UseCreateIncomeSheetDiscardParams) {
  const savedRef = useRef(false);
  const leavingWithoutSaveRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      leavingWithoutSaveRef.current = false;
      return;
    }
    if (!leavingWithoutSaveRef.current || !workspaceId) return;
    const lateId = draftIncomeIdFromQuery;
    if (!lateId) return;
    leavingWithoutSaveRef.current = false;
    void deleteIncome(workspaceId, lateId).catch(() => {});
    void queryClient.removeQueries({ queryKey: [CREATE_INCOME_DRAFT_QUERY_KEY] });
  }, [isOpen, draftIncomeIdFromQuery, workspaceId, queryClient]);

  const finalizeClose = useCallback(() => {
    const shouldDiscard = !savedRef.current;
    const idToDelete = draftIncomeIdRef.current;
    void queryClient.cancelQueries({
      queryKey: [CREATE_INCOME_DRAFT_QUERY_KEY],
    });
    leavingWithoutSaveRef.current = shouldDiscard;
    if (shouldDiscard && idToDelete && workspaceId) {
      void deleteIncome(workspaceId, idToDelete).catch(() => {});
    }
    savedRef.current = false;
    draftIncomeIdRef.current = null;
    void queryClient.removeQueries({
      queryKey: [CREATE_INCOME_DRAFT_QUERY_KEY],
    });
    onClose();
  }, [draftIncomeIdRef, onClose, queryClient, workspaceId]);

  const markSaved = useCallback(() => {
    savedRef.current = true;
  }, []);

  return {
    finalizeClose,
    markSaved,
  };
}

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createExpenseDraft,
  getExpense,
} from "../../../../services";
import { CREATE_EXPENSE_DRAFT_QUERY_KEY } from "../constants";

export function useCreateExpenseDraft(
  isOpen: boolean,
  workspaceId: string | undefined
) {
  const [draftSessionKey, setDraftSessionKey] = useState(0);
  const prevOpenRef = useRef(false);
  const draftExpenseIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setDraftSessionKey((k) => k + 1);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  const {
    data: draftData,
    isPending: isPendingDraft,
    isError: isErrorDraft,
  } = useQuery({
    queryKey: [CREATE_EXPENSE_DRAFT_QUERY_KEY, workspaceId, draftSessionKey],
    queryFn: () => createExpenseDraft(workspaceId!),
    enabled: Boolean(isOpen && workspaceId && draftSessionKey > 0),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const draftExpenseId = draftData?.expense_id;

  const { data: expenseDetail } = useQuery({
    queryKey: ["expense-detail", draftExpenseId],
    queryFn: () => getExpense(workspaceId!, draftExpenseId!),
    enabled: Boolean(isOpen && workspaceId && draftExpenseId),
  });

  useEffect(() => {
    if (draftData?.expense_id) {
      draftExpenseIdRef.current = draftData.expense_id;
    }
  }, [draftData?.expense_id]);

  return {
    draftData,
    isPendingDraft,
    isErrorDraft,
    expenseDetail,
    draftExpenseIdRef,
  };
}

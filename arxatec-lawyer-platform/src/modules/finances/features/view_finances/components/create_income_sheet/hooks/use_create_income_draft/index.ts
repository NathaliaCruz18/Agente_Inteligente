import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createIncomeDraft,
  getIncome,
} from "../../../../services";
import { CREATE_INCOME_DRAFT_QUERY_KEY } from "../constants";

export function useCreateIncomeDraft(
  isOpen: boolean,
  workspaceId: string | undefined
) {
  const [draftSessionKey, setDraftSessionKey] = useState(0);
  const prevOpenRef = useRef(false);
  const draftIncomeIdRef = useRef<string | null>(null);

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
    queryKey: [CREATE_INCOME_DRAFT_QUERY_KEY, workspaceId, draftSessionKey],
    queryFn: () => createIncomeDraft(workspaceId!),
    enabled: Boolean(isOpen && workspaceId && draftSessionKey > 0),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const draftIncomeId = draftData?.income_id;

  const { data: incomeDetail } = useQuery({
    queryKey: ["income-detail", draftIncomeId],
    queryFn: () => getIncome(workspaceId!, draftIncomeId!),
    enabled: Boolean(isOpen && workspaceId && draftIncomeId),
  });

  useEffect(() => {
    if (draftData?.income_id) {
      draftIncomeIdRef.current = draftData.income_id;
    }
  }, [draftData?.income_id]);

  return {
    draftData,
    isPendingDraft,
    isErrorDraft,
    incomeDetail,
    draftIncomeIdRef,
    draftIncomeId,
  };
}

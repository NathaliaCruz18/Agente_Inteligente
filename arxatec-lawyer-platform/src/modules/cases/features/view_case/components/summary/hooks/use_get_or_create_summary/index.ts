import { useCaseParams } from "@/modules/cases/hooks";
import { useEffect, useRef, useState } from "react";
import { useCreateSummary } from "../use_create_summary";
import { useGetListSummary } from "../use_get_list_summmary";

type SummaryListItem = {
  id: string;
};

const getNextSelectedSummaryId = (
  summaries: SummaryListItem[],
  currentSummaryId?: string
) => {
  if (currentSummaryId) {
    return currentSummaryId;
  }

  return summaries[0]?.id;
};

export const useGetOrCreateSummary = () => {
  const { workspaceId, caseId } = useCaseParams();
  const [summaryId, setSummaryId] = useState<string>();
  const hasInitializedRef = useRef(false);
  const {
    data: summaries,
    isPending: isPendingList,
    isError: isErrorList,
    error: errorList,
    refetch: refetchSummaries,
  } = useGetListSummary();
  const { createSummaryMutationAsync, isPending: isCreatingSummary } =
    useCreateSummary();

  useEffect(() => {
    setSummaryId(undefined);
    hasInitializedRef.current = false;
  }, [workspaceId, caseId]);

  useEffect(() => {
    if (!summaries) {
      return;
    }

    if (summaries.length > 0) {
      hasInitializedRef.current = true;
      setSummaryId((currentSummaryId) =>
        getNextSelectedSummaryId(summaries, currentSummaryId)
      );
      return;
    }

    if (hasInitializedRef.current) {
      return;
    }

    hasInitializedRef.current = true;
    const createInitialSummary = async () => {
      try {
        const createdSummaryId = await createSummaryMutationAsync();
        setSummaryId(createdSummaryId);
        await refetchSummaries();
      } catch {
        hasInitializedRef.current = false;
      }
    };

    void createInitialSummary();
  }, [summaries, createSummaryMutationAsync, refetchSummaries]);

  const createAndSelectSummary = async () => {
    const createdSummaryId = await createSummaryMutationAsync();
    setSummaryId(createdSummaryId);
    await refetchSummaries();
    return createdSummaryId;
  };

  return {
    summaries,
    summaryId,
    setSummaryId,
    createAndSelectSummary,
    isPendingList,
    isCreatingSummary,
    isPending: isPendingList || isCreatingSummary,
    isErrorList,
    isError: isErrorList,
    error: errorList,
  };
};

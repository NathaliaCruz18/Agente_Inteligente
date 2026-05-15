import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  deleteTask,
  getCreateTaskDraftPayload,
  getTask,
} from "../../../../services";

interface UseCreateTaskDraftParams {
  open: boolean;
  workspaceId: string | undefined;
  spaceId: string | undefined;
}

export function useCreateTaskDraft({
  open,
  workspaceId,
  spaceId,
}: UseCreateTaskDraftParams) {
  const queryClient = useQueryClient();
  const [draftSessionKey, setDraftSessionKey] = useState(0);
  const prevOpenRef = useRef(false);
  const draftTaskIdRef = useRef<string | null>(null);
  const leavingWithoutSaveRef = useRef(false);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setDraftSessionKey((k) => k + 1);
    }
    prevOpenRef.current = open;
  }, [open]);

  const {
    data: draftData,
    isPending: isPendingDraft,
    isError: isErrorDraft,
  } = useQuery({
    queryKey: ["create_task_draft", workspaceId, spaceId, draftSessionKey],
    queryFn: () => getCreateTaskDraftPayload(workspaceId!, spaceId!),
    enabled: Boolean(open && workspaceId && spaceId && draftSessionKey > 0),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const draftTaskId = draftData?.task_id;

  const { data: liveDraftTask } = useQuery({
    queryKey: ["task", draftTaskId],
    queryFn: () => getTask(workspaceId!, draftTaskId!),
    enabled: Boolean(open && workspaceId && draftTaskId),
  });

  useEffect(() => {
    if (draftData?.task_id) {
      draftTaskIdRef.current = draftData.task_id;
    }
  }, [draftData?.task_id]);

  useEffect(() => {
    if (open) {
      leavingWithoutSaveRef.current = false;
      return;
    }
    if (!leavingWithoutSaveRef.current || !workspaceId) return;
    const lateId = draftData?.task_id;
    if (!lateId) return;
    leavingWithoutSaveRef.current = false;
    void deleteTask(workspaceId, lateId).catch(() => {});
    void queryClient.removeQueries({ queryKey: ["create_task_draft"] });
  }, [open, draftData?.task_id, workspaceId, queryClient]);

  return {
    draftData,
    isPendingDraft,
    isErrorDraft,
    liveDraftTask,
    draftTaskIdRef,
    leavingWithoutSaveRef,
    queryClient,
  };
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  startTaskTimer,
  stopTaskTimer,
  createManualTimeLog,
  getTaskTimeLogs,
  getActiveTimeLog,
  type TaskTimeLog,
} from "../../../../services";
import { useEffect, useState } from "react";
import { useTasksParams } from "@/modules/tasks/hooks";

export const useTaskTimeTracking = (taskId?: string) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();

  const { data: timeLogs, isLoading: isLoadingLogs } = useQuery({
    queryKey: ["task-time-logs", taskId],
    queryFn: () => getTaskTimeLogs(workspaceId!, taskId!),
    enabled: !!workspaceId && !!taskId,
  });

  const { data: activeLog, isLoading: isLoadingActive } = useQuery({
    queryKey: ["active-time-log", workspaceId],
    queryFn: () => getActiveTimeLog(workspaceId!),
    enabled: !!workspaceId,
  });

  const isActiveInThisTask = Boolean(taskId) && activeLog?.task_id === taskId;

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isActiveInThisTask && activeLog?.start_time) {
      const startTime = new Date(activeLog.start_time).getTime();

      const updateCounter = () => {
        const now = new Date().getTime();
        setElapsedSeconds(Math.floor((now - startTime) / 1000));
      };

      updateCounter();
      interval = setInterval(updateCounter, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isActiveInThisTask, activeLog]);

  const totalTrackedSeconds =
    (timeLogs?.reduce(
      (acc: number, log: TaskTimeLog) => acc + (log.duration || 0),
      0,
    ) || 0) + (isActiveInThisTask ? elapsedSeconds : 0);

  const startMutation = useMutation<TaskTimeLog, Error, void>({
    mutationFn: () => startTaskTimer(workspaceId!, taskId!),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["active-time-log", workspaceId],
      });
      queryClient.invalidateQueries({ queryKey: ["task-time-logs", taskId] });
    },
  });

  const stopMutation = useMutation<TaskTimeLog, Error, string | undefined>({
    mutationFn: (description?: string) =>
      stopTaskTimer(workspaceId!, taskId!, description),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["active-time-log", workspaceId],
      });
      queryClient.invalidateQueries({ queryKey: ["task-time-logs", taskId] });
    },
  });

  const manualMutation = useMutation<
    TaskTimeLog,
    Error,
    Parameters<typeof createManualTimeLog>[2]
  >({
    mutationFn: (payload) =>
      createManualTimeLog(workspaceId!, taskId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task-time-logs", taskId] });
    },
  });

  return {
    timeLogs,
    activeLog,
    isActiveInThisTask,
    elapsedSeconds,
    totalTrackedSeconds,
    startTimer: () => {
      if (!workspaceId || !taskId) return;
      startMutation.mutate();
    },
    isStarting: startMutation.isPending,
    stopTimer: (description?: string) => {
      if (!workspaceId || !taskId) return;
      stopMutation.mutate(description);
    },
    isStopping: stopMutation.isPending,
    createManualLog: (...args: Parameters<typeof manualMutation.mutate>) => {
      if (!workspaceId || !taskId) return;
      manualMutation.mutate(...args);
    },
    isSavingManual: manualMutation.isPending,
    isLoading: isLoadingLogs || isLoadingActive,
  };
};

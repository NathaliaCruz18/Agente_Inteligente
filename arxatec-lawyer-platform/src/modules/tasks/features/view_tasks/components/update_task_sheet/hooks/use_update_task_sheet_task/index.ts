import { useQuery } from "@tanstack/react-query";
import { getTask } from "../../../../services";

interface UseUpdateTaskSheetTaskParams {
  open: boolean;
  taskId: string;
  workspaceId: string | undefined;
}

export function useUpdateTaskSheetTask({
  open,
  taskId,
  workspaceId,
}: UseUpdateTaskSheetTaskParams) {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: () => getTask(workspaceId!, taskId),
    enabled: Boolean(open && taskId && workspaceId),
  });
}

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getTaskTags } from "../../../../services";

export function taskTagsQueryKey(workspaceId?: string, spaceId?: string) {
  return ["task-tags", workspaceId, spaceId] as const;
}

export interface UseTaskTagsListParams {
  workspaceId: string | undefined;
  spaceId: string | undefined;
  /** Por defecto true; usa false para diferir la petición (p. ej. hasta abrir un popover). */
  enabled?: boolean;
}

export function useTaskTagsList({
  workspaceId,
  spaceId,
  enabled: enabledProp = true,
}: UseTaskTagsListParams) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: taskTagsQueryKey(workspaceId, spaceId),
    queryFn: () => getTaskTags(workspaceId!, spaceId!),
    enabled: !!workspaceId && !!spaceId && enabledProp,
  });

  const invalidateTaskTags = () =>
    queryClient.invalidateQueries({
      queryKey: taskTagsQueryKey(workspaceId, spaceId),
    });

  return {
    tags: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    invalidateTaskTags,
  };
}

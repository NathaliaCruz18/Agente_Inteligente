import type { QueryClient } from "@tanstack/react-query";

export const parseTaskDate = (
  value: string | null | undefined
): Date | undefined => {
  if (!value) return undefined;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
};

export function invalidateTaskRelatedQueries(
  queryClient: QueryClient,
  options: {
    invalidateDetailTaskIds?: string[];
    removeDetailTaskIds?: string[];
  } = {}
) {
  const { invalidateDetailTaskIds = [], removeDetailTaskIds = [] } = options;

  void queryClient.invalidateQueries({ queryKey: ["columns"] });
  void queryClient.invalidateQueries({ queryKey: ["case-tasks"] });

  for (const id of invalidateDetailTaskIds) {
    void queryClient.invalidateQueries({ queryKey: ["task", id] });
  }
  for (const id of removeDetailTaskIds) {
    void queryClient.removeQueries({ queryKey: ["task", id] });
  }
}

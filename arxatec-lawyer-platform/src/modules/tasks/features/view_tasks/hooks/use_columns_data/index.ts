import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getColumns } from "../../services";
import type { Column as ColumnType } from "@/types";
import { useTasksParams } from "@/modules/tasks/hooks";

export const useColumnsData = () => {
  const { workspaceId, spaceId } = useTasksParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["columns", workspaceId, spaceId],
    queryFn: () => getColumns(workspaceId!, spaceId!, "true"),
  });

  const [columns, setColumns] = useState<ColumnType[]>([]);

  useEffect(() => {
    if (data) setColumns(data);
  }, [data]);

  return { columns, setColumns, isLoading, isError };
};

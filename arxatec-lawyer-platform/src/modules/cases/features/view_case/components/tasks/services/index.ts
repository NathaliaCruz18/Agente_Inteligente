import { axiosInstance } from "@/interceptors";
import type { Column, Response } from "@/types";

type GetSpacesResponse = { spaces: { id: string }[] };

export const getTasksByCase = async (
  workspaceId: string,
  caseId: string
): Promise<Column[]> => {
  const spacesRes = await axiosInstance.get<Response<GetSpacesResponse>>(
    `/${workspaceId}/kanban/spaces`
  );
  const spaces = spacesRes.data?.data?.spaces;
  if (!spaces?.length) return [];

  const spaceId = spaces[0].id;
  const params = new URLSearchParams({
    with_task: "true",
    case_id: caseId,
  });

  const { data } = await axiosInstance.get<Response<Column[]>>(
    `/${workspaceId}/kanban/columns/${spaceId}?${params.toString()}`
  );
  if (!data.data) throw new Error("No se encontraron columnas.");

  return data.data;
};

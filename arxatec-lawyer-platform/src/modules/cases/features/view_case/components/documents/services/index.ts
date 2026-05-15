import { axiosInstance } from "@/interceptors";
import type { GetFolderResponse } from "../types";
import { MODULE, type Response, FileType } from "@/types";

export const getFolder = async (
  workspace_id: string,
  folderId: string,
  search?: string,
  type?: FileType,
  format?: string
): Promise<GetFolderResponse> => {
  const params = new URLSearchParams();
  params.set("module", MODULE.CASES);
  params.set("folder_id", folderId);
  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (format) {
    const formatArray: string[] = JSON.parse(format);
    formatArray.forEach((fmt) => params.append("mime_type", fmt));
  }

  const { data } = await axiosInstance.get<Response<GetFolderResponse>>(
    `/${workspace_id}/folders?${params.toString()}`
  );

  if (!data.data) throw new Error("No se pudo obtener la carpeta");

  return data.data;
};

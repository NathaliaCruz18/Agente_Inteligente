import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { GetCasesResponse } from "../types";

export const getCases = async (
  workspace_id: string,
  page: number,
  search?: string,
  category?: string,
  status?: string,
  urgency?: string,
  contact_id?: string,
  archivedOnly?: boolean
): Promise<GetCasesResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "20");
  if (search) {
    params.set("search", search);
  }
  if (category) {
    params.set("category", category);
  }
  if (status) {
    params.set("status", status);
  }
  if (urgency) {
    params.set("urgency", urgency);
  }
  if (contact_id) {
    params.set("contact_id", contact_id);
  }
  if (archivedOnly) {
    params.set("archived", "true");
  }

  const { data } = await axiosInstance.get<Response<GetCasesResponse>>(
    `/${workspace_id}/cases/manage?${params.toString()}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los casos");
  }
  return data.data;
};

import { axiosInstance } from "@/interceptors";
import type { UpdateCaseRequest, GetContactsResponse } from "../types";
import type { Case, Response } from "@/types";

export const updateCase = async (
  workspace_id: string,
  updateCaseRequest: UpdateCaseRequest,
  id: string
) => {
  await axiosInstance.put(
    `/${workspace_id}/cases/manage/${id}`,
    updateCaseRequest
  );
};

export const getContacts = async (
  workspace_id: string,
  page: number
): Promise<GetContactsResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "10");
  params.set("all", "true");
  const { data } = await axiosInstance.get<Response<GetContactsResponse>>(
    `/${workspace_id}/contacts?${params.toString()}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los contactos");
  }
  return data.data;
};

export const getCase = async (
  workspace_id: string,
  id: string
): Promise<Case> => {
  const { data } = await axiosInstance.get<Response<Case>>(
    `/${workspace_id}/cases/manage/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el caso");
  }
  return data.data;
};

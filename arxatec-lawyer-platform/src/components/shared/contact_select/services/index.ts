import { axiosInstance } from "@/interceptors";
import type { GetContactsResponse } from "@/modules/contacts/features/view_contacts/types";
import type { Contact, Response } from "@/types";

export const getContacts = async (
  workspace_id: string,
  page: number,
  search: string
): Promise<GetContactsResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "30");
  if (search) {
    params.set("search", search);
  }
  const { data } = await axiosInstance.get<Response<GetContactsResponse>>(
    `/${workspace_id}/contacts?${params.toString()}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los clientes");
  }
  return data.data;
};

export const getContact = async (
  workspace_id: string,
  id: string
): Promise<Contact> => {
  const { data } = await axiosInstance.get<Response<Contact>>(
    `/${workspace_id}/contacts/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el cliente");
  }
  return data.data;
};

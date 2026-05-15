import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { Contact } from "@/types/contacts";

export const updateContact = async (
  workspace_id: string,
  id: string,
  updateContactRequest: FormData
) => {
  const { data } = await axiosInstance.put(
    `/${workspace_id}/contacts/${id}`,
    updateContactRequest
  );
  return data;
};

export const getContact = async (
  workspace_id: string,
  id: string
): Promise<Contact> => {
  const { data } = await axiosInstance.get<Response<Contact>>(
    `/${workspace_id}/contacts/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el contacto");
  }
  return data.data;
};

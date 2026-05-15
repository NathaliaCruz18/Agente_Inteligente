import { axiosInstance } from "@/interceptors";
import type { Contact, Response } from "@/types";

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

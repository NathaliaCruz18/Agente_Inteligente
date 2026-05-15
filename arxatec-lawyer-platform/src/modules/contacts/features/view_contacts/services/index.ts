import { axiosInstance } from "@/interceptors";
import type {
  Response,
  Contact,
  ContactCustomFieldItem,
  ContactTag,
} from "@/types";
import type { GetContactsResponse } from "../types";

export const contactTagsQueryKey = (workspaceId: string | undefined) =>
  ["contact-tags", workspaceId] as const;

export type ContactTagFromApi = ContactTag & {
  created_at?: string;
  updated_at?: string;
};

export const getContactTags = async (
  workspace_id: string
): Promise<ContactTagFromApi[]> => {
  const { data } = await axiosInstance.get<
    Response<{ tags: ContactTagFromApi[] }>
  >(`/${workspace_id}/contacts/tags`);
  if (!data.data?.tags) {
    throw new Error("No se pudieron obtener las etiquetas");
  }
  return data.data.tags;
};

export const createContactTag = async (
  workspace_id: string,
  payload: { name: string; color?: string }
): Promise<ContactTagFromApi> => {
  const { data } = await axiosInstance.post<Response<ContactTagFromApi>>(
    `/${workspace_id}/contacts/tags`,
    payload
  );
  if (!data.data) {
    throw new Error("No se pudo crear la etiqueta");
  }
  return data.data;
};

export const updateContactTag = async (
  workspace_id: string,
  tag_id: string,
  payload: { name?: string; color?: string | null }
): Promise<ContactTagFromApi> => {
  const { data } = await axiosInstance.patch<Response<ContactTagFromApi>>(
    `/${workspace_id}/contacts/tags/${tag_id}`,
    payload
  );
  if (!data.data) {
    throw new Error("No se pudo actualizar la etiqueta");
  }
  return data.data;
};

export const deleteContactTag = async (
  workspace_id: string,
  tag_id: string
): Promise<void> => {
  await axiosInstance.delete(`/${workspace_id}/contacts/tags/${tag_id}`);
};

export const getContacts = async (
  workspace_id: string,
  page: number,
  search: string,
  tagId?: string,
  archivedOnly?: boolean
): Promise<GetContactsResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "32");
  if (search) {
    params.set("search", search);
  }
  if (tagId) {
    params.set("tag_id", tagId);
  }
  if (archivedOnly) {
    params.set("archived", "true");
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

export const archiveContact = async (workspace_id: string, id: string) => {
  await axiosInstance.patch(`/${workspace_id}/contacts/archive/${id}`);
};

export const restoreContact = async (workspace_id: string, id: string) => {
  await axiosInstance.patch(`/${workspace_id}/contacts/restore/${id}`);
};

export const deleteContact = async (workspace_id: string, id: string) => {
  await axiosInstance.delete(`/${workspace_id}/contacts/delete/${id}`);
};

export const createContactDraft = async (
  workspace_id: string
): Promise<{ contact_id: string; folder_id: string }> => {
  const { data: response } = await axiosInstance.post<
    Response<{ contact_id: string; folder_id: string }>
  >(`/${workspace_id}/contacts/draft`);
  if (!response.data) {
    throw new Error("No se recibió el borrador del contacto.");
  }
  return response.data;
};

export const deleteContactDraft = async (
  workspace_id: string,
  contact_id: string
) => {
  await axiosInstance.delete(`/${workspace_id}/contacts/draft/${contact_id}`);
};

export type ContactCustomFieldPayload = {
  type: ContactCustomFieldItem["type"];
  title: string;
  description?: string;
  value?: string | null;
};

export const getContactCustomFields = async (
  workspace_id: string,
  contact_id: string
): Promise<ContactCustomFieldItem[]> => {
  const { data: body } = await axiosInstance.get<
    Response<{ custom_fields: ContactCustomFieldItem[] }>
  >(`/${workspace_id}/contacts/${contact_id}/custom-fields`);
  if (!body.data?.custom_fields) {
    throw new Error("No se pudieron cargar los campos personalizados.");
  }
  return body.data.custom_fields;
};

export const createContactCustomField = async (
  workspace_id: string,
  contact_id: string,
  payload: ContactCustomFieldPayload
): Promise<ContactCustomFieldItem> => {
  const { data: body } = await axiosInstance.post<
    Response<{ custom_field: ContactCustomFieldItem }>
  >(`/${workspace_id}/contacts/${contact_id}/custom-fields`, payload);
  if (!body.data?.custom_field) {
    throw new Error("No se pudo crear el campo personalizado.");
  }
  return body.data.custom_field;
};

export const updateContactCustomField = async (
  workspace_id: string,
  contact_id: string,
  field_id: string,
  payload: ContactCustomFieldPayload
): Promise<ContactCustomFieldItem> => {
  const { data: body } = await axiosInstance.put<
    Response<{ custom_field: ContactCustomFieldItem }>
  >(
    `/${workspace_id}/contacts/${contact_id}/custom-fields/${field_id}`,
    payload
  );
  if (!body.data?.custom_field) {
    throw new Error("No se pudo actualizar el campo personalizado.");
  }
  return body.data.custom_field;
};

export const deleteContactCustomField = async (
  workspace_id: string,
  contact_id: string,
  field_id: string
) => {
  await axiosInstance.delete(
    `/${workspace_id}/contacts/${contact_id}/custom-fields/${field_id}`
  );
};

export const contactCustomFieldsQueryKey = (
  workspace_id: string | undefined,
  contact_id: string | undefined
) => ["contact-custom-fields", workspace_id, contact_id] as const;

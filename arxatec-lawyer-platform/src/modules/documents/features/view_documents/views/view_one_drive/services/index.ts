import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import { resolveBlobPreviewMimeType } from "../../../utilities";

export interface OneDriveItem {
  id: string;
  name: string;
  mimeType: string;
  isFolder: boolean;
  size?: number;
  lastModifiedDateTime?: string;
  webUrl?: string;
}

export interface OneDriveFileMetadata {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
  lastModifiedDateTime?: string;
  webUrl?: string;
  parentReference?: { id?: string; path?: string };
  isFolder: boolean;
}

export interface OneDriveListApiResponse {
  files: OneDriveItem[];
  skipToken?: string;
}

export interface OneDriveListResponse {
  folders: OneDriveItem[];
  files: OneDriveItem[];
  nextPageToken?: string;
}

export const listOneDriveFiles = async (
  workspaceId: string,
  folderId?: string | null,
  skipToken?: string,
  microsoftAccountId?: string,
  search?: string,
): Promise<OneDriveListResponse> => {
  const params = new URLSearchParams();
  if (folderId) params.set("folder_id", folderId);
  if (skipToken) params.set("skip_token", skipToken);
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);
  if (search) params.set("search", search);

  const { data } = await axiosInstance.get<Response<OneDriveListApiResponse>>(
    `/${workspaceId}/microsoft/drive/files?${params.toString()}`,
  );

  if (!data.data)
    throw new Error("No se pudieron obtener los archivos de OneDrive");

  const all = data.data.files;
  return {
    folders: all.filter((f) => f.isFolder),
    files: all.filter((f) => !f.isFolder),
    nextPageToken: data.data.skipToken,
  };
};

export const getOneDriveFile = async (
  workspaceId: string,
  fileId: string,
  microsoftAccountId?: string,
): Promise<OneDriveFileMetadata> => {
  const params = new URLSearchParams();
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);

  const { data } = await axiosInstance.get<Response<OneDriveFileMetadata>>(
    `/${workspaceId}/microsoft/drive/files/${fileId}?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener el archivo");
  return data.data;
};

export const getOneDrivePreviewUrl = async (
  workspaceId: string,
  fileId: string,
  microsoftAccountId?: string,
): Promise<{ url: string | null; mimeType: string }> => {
  const params = new URLSearchParams();
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);
  params.set("as_url", "true");

  const { data } = await axiosInstance.get<
    Response<{ url: string | null; mimeType: string }>
  >(
    `/${workspaceId}/microsoft/drive/files/${fileId}/preview?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener la vista previa");
  return data.data;
};

export const fetchOneDrivePreviewFile = async (
  workspaceId: string,
  fileId: string,
  fileName: string,
  microsoftAccountId?: string,
  driveMimeType?: string,
): Promise<File> => {
  const params = new URLSearchParams();
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);

  const response = await axiosInstance.get(
    `/${workspaceId}/microsoft/drive/files/${fileId}/preview?${params.toString()}`,
    { responseType: "blob" },
  );

  const rawCt = response.headers["content-type"];
  const contentType = resolveBlobPreviewMimeType(rawCt, fileName, driveMimeType);

  return new File([response.data], fileName, { type: contentType });
};

export async function disconnectOneDrive(
  workspaceId: string,
  microsoftAccountId?: string,
): Promise<string> {
  const params = new URLSearchParams();
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);

  const qs = params.toString();
  const { data } = await axiosInstance.delete<
    Response<{ deleted: number }>
  >(
    `/${workspaceId}/microsoft/drive/disconnect${qs ? `?${qs}` : ""}`,
  );

  return data.description || data.message;
}

export const downloadOneDriveFile = async (
  workspaceId: string,
  fileId: string,
  fileName: string,
  microsoftAccountId?: string,
): Promise<void> => {
  const params = new URLSearchParams();
  if (microsoftAccountId) params.set("microsoft_account_id", microsoftAccountId);

  const response = await axiosInstance.get(
    `/${workspaceId}/microsoft/drive/files/${fileId}/download?${params.toString()}`,
    { responseType: "blob" },
  );

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

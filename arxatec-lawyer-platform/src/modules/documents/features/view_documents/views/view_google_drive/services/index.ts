import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import { resolveBlobPreviewMimeType } from "../../../utilities";

export interface GoogleDriveItem {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
}

export interface GoogleDriveFileMetadata {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
  size?: string;
  md5Checksum?: string;
  modifiedTime?: string;
  webViewLink?: string;
  webContentLink?: string;
  thumbnailLink?: string;
}

export interface GoogleDriveListApiResponse {
  files: GoogleDriveItem[];
  nextPageToken?: string;
}

const FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";

export interface GoogleDriveListResponse {
  folders: GoogleDriveItem[];
  files: GoogleDriveItem[];
  nextPageToken?: string;
}

export const listGoogleDriveFiles = async (
  workspaceId: string,
  folderId?: string | null,
  pageToken?: string,
  googleAccountId?: string,
  search?: string,
): Promise<GoogleDriveListResponse> => {
  const params = new URLSearchParams();
  if (folderId) params.set("folder_id", folderId);
  if (pageToken) params.set("page_token", pageToken);
  if (googleAccountId) params.set("google_account_id", googleAccountId);
  if (search) params.set("search", search);

  const { data } = await axiosInstance.get<
    Response<GoogleDriveListApiResponse>
  >(`/${workspaceId}/google/drive/files?${params.toString()}`);

  if (!data.data)
    throw new Error("No se pudieron obtener los archivos de Google Drive");

  const allFiles = data.data.files;
  return {
    folders: allFiles.filter((f) => f.mimeType === FOLDER_MIME_TYPE),
    files: allFiles.filter((f) => f.mimeType !== FOLDER_MIME_TYPE),
    nextPageToken: data.data.nextPageToken,
  };
};

export const getGoogleDriveFile = async (
  workspaceId: string,
  fileId: string,
  googleAccountId?: string,
): Promise<GoogleDriveFileMetadata> => {
  const params = new URLSearchParams();
  if (googleAccountId) params.set("google_account_id", googleAccountId);

  const { data } = await axiosInstance.get<Response<GoogleDriveFileMetadata>>(
    `/${workspaceId}/google/drive/files/${fileId}?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener el archivo");
  return data.data;
};

export const getGoogleDrivePreviewUrl = async (
  workspaceId: string,
  fileId: string,
  googleAccountId?: string,
): Promise<{ url: string | null; mimeType: string }> => {
  const params = new URLSearchParams();
  if (googleAccountId) params.set("google_account_id", googleAccountId);
  params.set("as_url", "true");

  const { data } = await axiosInstance.get<
    Response<{ url: string | null; mimeType: string }>
  >(
    `/${workspaceId}/google/drive/files/${fileId}/preview?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener la vista previa");
  return data.data;
};

/** Stream del preview en línea (export para Google Docs/Sheets/Slides, media para binarios). */
export const fetchGoogleDrivePreviewFile = async (
  workspaceId: string,
  fileId: string,
  fileName: string,
  googleAccountId?: string,
  /** mimeType del listado de Drive; el blob suele venir como application/octet-stream. */
  driveMimeType?: string,
): Promise<File> => {
  const params = new URLSearchParams();
  if (googleAccountId) params.set("google_account_id", googleAccountId);

  const response = await axiosInstance.get(
    `/${workspaceId}/google/drive/files/${fileId}/preview?${params.toString()}`,
    { responseType: "blob" },
  );

  const rawCt = response.headers["content-type"];
  const contentType = resolveBlobPreviewMimeType(rawCt, fileName, driveMimeType);

  return new File([response.data], fileName, { type: contentType });
};

export async function disconnectGoogleDrive(
  workspaceId: string,
  googleAccountId?: string,
): Promise<string> {
  const params = new URLSearchParams();
  if (googleAccountId) params.set("google_account_id", googleAccountId);

  const qs = params.toString();
  const { data } = await axiosInstance.delete<
    Response<{ deleted: number }>
  >(
    `/${workspaceId}/google/drive/disconnect${qs ? `?${qs}` : ""}`,
  );

  return data.description || data.message;
}

export const downloadGoogleDriveFile = async (
  workspaceId: string,
  fileId: string,
  fileName: string,
  googleAccountId?: string,
): Promise<void> => {
  const params = new URLSearchParams();
  if (googleAccountId) params.set("google_account_id", googleAccountId);

  const response = await axiosInstance.get(
    `/${workspaceId}/google/drive/files/${fileId}/download?${params.toString()}`,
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

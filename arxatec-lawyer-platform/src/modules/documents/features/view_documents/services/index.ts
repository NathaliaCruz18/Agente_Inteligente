import { axiosInstance } from "@/interceptors";
import type {
  Response,
  DocumentFile as FileType,
  FileType as FileTypeItem,
} from "@/types";
import type {
  GetFolderResponse,
  GetStorageQuotaResponse,
  View,
} from "../types";
import {
  type Folder,
  type DocumentBlock,
  type DocumentSchema,
  type FileAsset,
  type FileProcessingStatus,
  MODULE,
} from "@/types/documents";

export const getFileVersions = async (
  workspaceId: string,
  fileId: string,
): Promise<FileAsset[]> => {
  const { data } = await axiosInstance.get<Response<FileAsset[]>>(
    `/${workspaceId}/files/versions/${fileId}`,
  );
  if (!data.data) throw new Error("No se pudieron obtener las versiones");
  return data.data;
};

export const deleteFileVersion = async (
  workspaceId: string,
  assetId: string,
) => {
  await axiosInstance.delete(`/${workspaceId}/files/versions/${assetId}`);
};

export const getFileVersionURL = async (
  workspaceId: string,
  assetId: string,
): Promise<string> => {
  const { data } = await axiosInstance.get<Response<{ url: string }>>(
    `/${workspaceId}/files/versions/url/${assetId}`,
  );
  return data.data?.url || "";
};

export const createFolder = async (
  workspaceId: string,
  name: string,
  module: string,
  parentId?: string,
): Promise<Folder> => {
  const { data } = await axiosInstance.post<Response<Folder>>(
    `/${workspaceId}/folders`,
    {
      name,
      module,
      parent_id: parentId,
    },
  );

  if (!data.data) throw new Error("No se pudo crear la carpeta");

  return data.data;
};

export const getFolder = async (
  workspaceId: string,
  module: View,
  folderId?: string | null,
  search?: string,
  type?: FileTypeItem,
  format?: string,
): Promise<GetFolderResponse> => {
  const params = new URLSearchParams();
  params.set("module", module);
  if (folderId) {
    params.set("folder_id", folderId);
  }
  if (search) {
    params.set("search", search);
  }
  if (type) {
    params.set("type", type);
  }
  if (format) {
    const formatArray: string[] = JSON.parse(format);
    formatArray.forEach((fmt) => params.append("mime_type", fmt));
  }

  const { data } = await axiosInstance.get<Response<GetFolderResponse>>(
    `/${workspaceId}/folders?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener la carpeta");

  return data.data;
};

export interface UploadFileResponse {
  id: string;
  name: string;
  processing_status: FileProcessingStatus;
}

export const uploadFile = async (
  workspaceId: string,
  file: File,
  module: string,
  folderId?: string,
  isReplacement?: boolean,
  fileId?: string,
  onProgress?: (progress: number, speed: number) => void,
): Promise<UploadFileResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("module", module);

  if (folderId) {
    formData.append("id", folderId);
  }

  if (isReplacement) {
    formData.append("isReplacement", "true");
  }

  if (fileId) {
    formData.append("fileId", fileId);
  }

  let lastTime = Date.now();
  let lastLoaded = 0;

  const { data } = await axiosInstance.post<Response<UploadFileResponse>>(
    `/${workspaceId}/files/upload`,
    formData,
    {
      onUploadProgress: onProgress
        ? (event) => {
            if (!event.total) return;

            const progress = Math.round((event.loaded / event.total) * 100);
            const now = Date.now();
            const deltaTime = (now - lastTime) / 1000;
            const speed =
              deltaTime > 0 ? (event.loaded - lastLoaded) / deltaTime : 0;

            lastTime = now;
            lastLoaded = event.loaded;

            onProgress(progress, Math.max(0, speed));
          }
        : undefined,
    },
  );

  if (!data.data) {
    throw new Error("No se pudo subir el archivo");
  }

  return data.data;
};

export const archiveFile = async (workspaceId: string, fileId: string) => {
  await axiosInstance.patch(`/${workspaceId}/files/archive/${fileId}`);
};

export const archiveFolder = async (workspaceId: string, folderId: string) => {
  await axiosInstance.patch(`/${workspaceId}/folders/archive/${folderId}`);
};

export const changeNameFolder = async (
  workspaceId: string,
  folderId: string,
  newName: string,
) => {
  await axiosInstance.patch(`/${workspaceId}/folders/name/${folderId}`, {
    name: newName,
  });
};

export const changeNameFile = async (
  workspaceId: string,
  fileId: string,
  newName: string,
) => {
  await axiosInstance.patch(`/${workspaceId}/files/name/${fileId}`, {
    name: newName,
  });
};

export const getFile = async (
  workspaceId: string,
  fileId: string,
): Promise<FileType> => {
  const { data } = await axiosInstance.get<Response<FileType>>(
    `/${workspaceId}/files/${fileId}`,
  );
  if (!data.data) throw new Error("No se pudo obtener el archivo");

  return data.data;
};

export const getFileURL = async (workspaceId: string, fileId: string) => {
  const { data } = await axiosInstance.get<
    Response<{ url: string; id: string }>
  >(`/${workspaceId}/files/url/${fileId}`);
  if (!data.data)
    throw new Error("No se pudo obtener la vista previa del archivo");

  return data.data.url;
};

export const downloadFiles = async (
  workspaceId: string,
  items: Array<{ id: string; type: FileTypeItem }>,
) => {
  const response = await axiosInstance.post(
    `/${workspaceId}/folders/download`,
    { items },
    {
      responseType: "blob",
    },
  );

  // Create a url for the blob
  const url = window.URL.createObjectURL(new Blob([response.data]));

  // Create link and download
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `documents-${Date.now()}.zip`);
  document.body.appendChild(link);
  link.click();

  // Clean up
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getFolderArchived = async (
  workspaceId: string,
  folderId?: string | null,
  search?: string,
  type?: FileTypeItem,
  format?: string,
): Promise<GetFolderResponse> => {
  const params = new URLSearchParams();
  if (folderId) {
    params.set("folder_id", folderId);
  }
  if (search) {
    params.set("search", search);
  }
  if (type) {
    params.set("type", type);
  }
  if (format) {
    const formatArray: string[] = JSON.parse(format);
    formatArray.forEach((fmt) => params.append("mime_type", fmt));
  }

  const { data } = await axiosInstance.get<Response<GetFolderResponse>>(
    `/${workspaceId}/folders/archived/?${params.toString()}`,
  );

  if (!data.data) throw new Error("No se pudo obtener la carpeta");

  return data.data;
};

export const getStorageQuota = async (workspaceId: string) => {
  const { data } = await axiosInstance.get<Response<GetStorageQuotaResponse>>(
    `/${workspaceId}/storage/quota/`,
  );

  if (!data.data)
    throw new Error("No se pudo obtener la cuota de almacenamiento");

  return data.data;
};

export const deleteFile = async (workspaceId: string, fileId: string) => {
  await axiosInstance.delete(`/${workspaceId}/files/${fileId}`);
};

export const deleteFolder = async (workspaceId: string, folderId: string) => {
  await axiosInstance.delete(`/${workspaceId}/folders/${folderId}`);
};

export const restoreFile = async (workspaceId: string, fileId: string) => {
  await axiosInstance.patch(`/${workspaceId}/files/restore/${fileId}`);
};

export const restoreFolder = async (workspaceId: string, folderId: string) => {
  await axiosInstance.patch(`/${workspaceId}/folders/restore/${folderId}`);
};

export const getFolderById = async (
  workspaceId: string,
  folderId: string,
): Promise<Folder> => {
  const { data } = await axiosInstance.get<Response<Folder>>(
    `/${workspaceId}/folders/${folderId}`,
  );

  if (!data.data) throw new Error("No se pudo obtener la carpeta");

  return data.data;
};

export const getTranscription = async (
  workspaceId: string,
  fileId: string,
): Promise<{ content: string } | null> => {
  const { data } = await axiosInstance.get<
    Response<{ content: string } | null>
  >(`/${workspaceId}/files/${fileId}/transcription`);
  return data.data ?? null;
};

export const getDocumentBlocks = async (
  workspaceId: string,
  fileId: string,
): Promise<DocumentBlock | null> => {
  const { data } = await axiosInstance.get<Response<DocumentBlock | null>>(
    `/${workspaceId}/documents/${fileId}/blocks`,
  );

  return data.data ?? null;
};

export const saveDocumentBlocks = async (
  workspaceId: string,
  fileId: string,
  schema: DocumentSchema,
): Promise<DocumentBlock> => {
  const { data } = await axiosInstance.post<Response<DocumentBlock>>(
    `/${workspaceId}/documents/${fileId}/blocks`,
    schema,
  );
  if (!data.data) throw new Error("No se pudo guardar el documento");

  return data.data;
};

export const createDocument = async (
  workspaceId: string,
  name: string,
  module: string,
  folderId?: string,
): Promise<FileType> => {
  const { data } = await axiosInstance.post<Response<FileType>>(
    `/${workspaceId}/documents`,
    {
      name,
      module,
      folder_id: folderId,
    },
  );
  if (!data.data) throw new Error("No se pudo crear el documento");

  return data.data;
};

export const uploadDocumentAsset = async (
  workspaceId: string,
  fileId: string,
  file: File,
) => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await axiosInstance.post(
    `/${workspaceId}/documents/${fileId}/assets`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return data.data.url;
};

export const generatePdf = async (
  workspaceId: string,
  html: string,
  name: string,
  module: string,
  folderId?: string,
): Promise<UploadFileResponse> => {
  const { data } = await axiosInstance.post<Response<UploadFileResponse>>(
    `/${workspaceId}/files/generate/pdf`,
    {
      html,
      name,
      module,
      folder_id: folderId,
    },
  );

  if (!data.data) {
    throw new Error("No se pudo generar el PDF");
  }

  return data.data;
};
export const generateWord = async (
  workspaceId: string,
  html: string,
  name: string,
  module: string = MODULE.UNIT,
  folderId?: string,
): Promise<void> => {
  await axiosInstance.post(`/${workspaceId}/files/generate/word`, {
    html,
    name,
    module,
    folder_id: folderId,
  });
};

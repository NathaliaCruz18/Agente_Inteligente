import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import { VIEW, type View } from "../../../types";

export type ImportedFileResult = { id: string; name: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function toOptionalUuidAccountId(
  id: string | undefined,
): string | undefined {
  if (!id || !UUID_RE.test(id)) return undefined;
  return id;
}

export async function importSingleFile(params: {
  workspaceId: string;
  view: View;
  targetFolderId: string;
  fileId: string;
  googleAccountId?: string;
  microsoftAccountId?: string;
}): Promise<ImportedFileResult[]> {
  const { workspaceId, view, targetFolderId, fileId, googleAccountId, microsoftAccountId } = params;
  const googleUuid = toOptionalUuidAccountId(googleAccountId);
  const microsoftUuid = toOptionalUuidAccountId(microsoftAccountId);

  if (view === VIEW.GOOGLE_DRIVE) {
    const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
      `/${workspaceId}/google/drive/files/import`,
      {
        file_ids: [fileId],
        folder_id: targetFolderId,
        ...(googleUuid ? { google_account_id: googleUuid } : {}),
      },
    );
    if (!data.data) throw new Error(data.message || "Error al importar");
    return data.data;
  }

  if (view === VIEW.ONE_DRIVE) {
    const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
      `/${workspaceId}/microsoft/drive/files/import`,
      {
        file_ids: [fileId],
        folder_id: targetFolderId,
        ...(microsoftUuid ? { microsoft_account_id: microsoftUuid } : {}),
      },
    );
    if (!data.data) throw new Error(data.message || "Error al importar");
    return data.data;
  }

  const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
    `/${workspaceId}/files/copy`,
    {
      file_ids: [fileId],
      folder_id: targetFolderId,
    },
  );
  if (!data.data) throw new Error(data.message || "Error al copiar");
  return data.data;
}

export async function importSingleFolder(params: {
  workspaceId: string;
  view: View;
  targetFolderId: string;
  folderId: string;
  googleAccountId?: string;
  microsoftAccountId?: string;
}): Promise<ImportedFileResult[]> {
  const { workspaceId, view, targetFolderId, folderId, googleAccountId, microsoftAccountId } = params;
  const googleUuid = toOptionalUuidAccountId(googleAccountId);
  const microsoftUuid = toOptionalUuidAccountId(microsoftAccountId);

  if (view === VIEW.GOOGLE_DRIVE) {
    const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
      `/${workspaceId}/google/drive/files/import`,
      {
        folder_ids: [folderId],
        folder_id: targetFolderId,
        ...(googleUuid ? { google_account_id: googleUuid } : {}),
      },
    );
    if (!data.data) throw new Error(data.message || "Error al importar");
    return data.data;
  }

  if (view === VIEW.ONE_DRIVE) {
    const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
      `/${workspaceId}/microsoft/drive/files/import`,
      {
        folder_ids: [folderId],
        folder_id: targetFolderId,
        ...(microsoftUuid ? { microsoft_account_id: microsoftUuid } : {}),
      },
    );
    if (!data.data) throw new Error(data.message || "Error al importar");
    return data.data;
  }

  const { data } = await axiosInstance.post<Response<ImportedFileResult[]>>(
    `/${workspaceId}/files/copy`,
    {
      folder_ids: [folderId],
      folder_id: targetFolderId,
    },
  );
  if (!data.data) throw new Error(data.message || "Error al copiar");
  return data.data;
}

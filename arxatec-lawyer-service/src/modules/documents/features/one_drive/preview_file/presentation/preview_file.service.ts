import axios from 'axios';
import type { Readable } from 'stream';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { getGraphAccessToken, sanitizeFilename } from '../../shared/utils';
import { MICROSOFT_GRAPH_BASE_URL, ONEDRIVE_FOLDER_FACET_KEY } from '../../shared/constants';

export async function getOneDrivePreviewUrlPayload(
  userId: string,
  workspaceId: string,
  fileId: string,
  microsoftAccountId: string | undefined,
): Promise<{ url: string | null; mimeType: string }> {
  const { accessToken } = await getGraphAccessToken(userId, workspaceId, microsoftAccountId);

  const metaUrl = `${MICROSOFT_GRAPH_BASE_URL}/me/drive/items/${encodeURIComponent(fileId)}`;
  const { status: metaStatus, data: metaData } = await axios.get(metaUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: { $select: 'id,name,file,folder,webUrl' },
    validateStatus: () => true,
  });

  if (metaStatus === 404) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }
  if (metaStatus !== 200 || typeof metaData !== 'object' || metaData === null) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const item = metaData as Record<string, unknown>;
  const file = item.file as Record<string, unknown> | undefined;
  const mimeType = typeof file?.mimeType === 'string' ? file.mimeType : 'application/octet-stream';

  const previewUrl = `${MICROSOFT_GRAPH_BASE_URL}/me/drive/items/${encodeURIComponent(fileId)}/preview`;
  const { status: prevStatus, data: prevData } = await axios.post(
    previewUrl,
    {},
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      validateStatus: () => true,
    },
  );

  let url: string | null = null;
  if (prevStatus === 200 && typeof prevData === 'object' && prevData !== null) {
    const pd = prevData as Record<string, unknown>;
    if (typeof pd.getUrl === 'string') {
      url = pd.getUrl;
    }
  }

  if (!url && typeof item.webUrl === 'string') {
    url = item.webUrl as string;
  }

  return { url, mimeType };
}

export async function previewFileService(
  userId: string,
  workspaceId: string,
  fileId: string,
  microsoftAccountId: string | undefined,
): Promise<{
  stream: Readable;
  contentType: string;
  contentDisposition: string;
}> {
  const { accessToken } = await getGraphAccessToken(userId, workspaceId, microsoftAccountId);

  const metaUrl = `${MICROSOFT_GRAPH_BASE_URL}/me/drive/items/${encodeURIComponent(fileId)}`;
  const { status: metaStatus, data: metaData } = await axios.get(metaUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: { $select: 'id,name,file,folder' },
    validateStatus: () => true,
  });

  if (metaStatus === 404) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }
  if (metaStatus !== 200 || typeof metaData !== 'object' || metaData === null) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const item = metaData as Record<string, unknown>;
  if (ONEDRIVE_FOLDER_FACET_KEY in item) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FOLDER_NOT_FILE_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const file = item.file as Record<string, unknown> | undefined;
  const mimeType = typeof file?.mimeType === 'string' ? file.mimeType : 'application/octet-stream';
  const name = typeof item.name === 'string' ? item.name : 'file';

  const contentUrl = `${MICROSOFT_GRAPH_BASE_URL}/me/drive/items/${encodeURIComponent(fileId)}/content`;
  const streamResponse = await axios.get<Readable>(contentUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    responseType: 'stream',
    maxRedirects: 5,
  });

  if (streamResponse.status !== 200) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const headerCt = streamResponse.headers['content-type'];
  const contentType =
    typeof headerCt === 'string' && headerCt.length > 0 ? headerCt : mimeType;

  const safeName = sanitizeFilename(name);
  const contentDisposition = `inline; filename="${safeName}"`;

  return {
    stream: streamResponse.data,
    contentType,
    contentDisposition,
  };
}

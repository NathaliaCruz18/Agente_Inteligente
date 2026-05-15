import axios from 'axios';
import type { Readable } from 'stream';

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError, resolveMimeTypeForFile } from '../../../../../../utils';
import { getGraphAccessToken, sanitizeFilename } from '../../shared/utils';
import { MICROSOFT_GRAPH_BASE_URL, ONEDRIVE_FOLDER_FACET_KEY } from '../../shared/constants';

export async function downloadFileService(
  userId: string,
  workspaceId: string,
  fileId: string,
  microsoftAccountId: string | undefined,
): Promise<{
  stream: Readable;
  contentType: string;
  contentDisposition: string;
  fileName: string;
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
  const contentDisposition = `attachment; filename="${safeName}"`;
  const resolvedContentType = resolveMimeTypeForFile(safeName, contentType);

  return {
    stream: streamResponse.data,
    contentType: resolvedContentType,
    contentDisposition,
    fileName: safeName,
  };
}

/**
 * Downloads the OneDrive file into a buffer (workspace import path).
 */
export async function downloadOneDriveFileBuffer(
  userId: string,
  workspaceId: string,
  fileId: string,
  microsoftAccountId: string | undefined,
): Promise<{ buffer: Buffer; contentType: string; fileName: string }> {
  const { stream, contentType, fileName } = await downloadFileService(
    userId,
    workspaceId,
    fileId,
    microsoftAccountId,
  );
  const buffer = await streamToBuffer(stream);
  return { buffer, contentType, fileName };
}

import axios from 'axios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { getGraphAccessToken, mapDriveItemToMetadata } from '../../shared/utils';
import { MICROSOFT_GRAPH_BASE_URL } from '../../shared/constants';
import type { OneDriveFileMetadata } from '../../shared/domain/one_drive.types';

export async function getFileService(
  userId: string,
  workspaceId: string,
  fileId: string,
  microsoftAccountId?: string,
): Promise<OneDriveFileMetadata> {
  const { accessToken } = await getGraphAccessToken(userId, workspaceId, microsoftAccountId);

  const url = `${MICROSOFT_GRAPH_BASE_URL}/me/drive/items/${encodeURIComponent(fileId)}`;

  const { status, data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: {
      $select: 'id,name,file,folder,size,lastModifiedDateTime,webUrl,parentReference',
    },
    validateStatus: () => true,
  });

  if (status === 404) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (status !== 200 || typeof data !== 'object' || data === null) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  return mapDriveItemToMetadata(data as Record<string, unknown>);
}

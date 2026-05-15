import axios from 'axios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { logger } from '../../../../../../config';
import { getGraphAccessToken } from '../../shared/utils';
import { MICROSOFT_GRAPH_BASE_URL, ONEDRIVE_FOLDER_FACET_KEY } from '../../shared/constants';
import type { OneDriveListFilesResult } from '../domain/list_files.types';

function buildListUrl(folderId: string | undefined, search: string | undefined): string {
  const base = `${MICROSOFT_GRAPH_BASE_URL}/me/drive`;

  if (search && search.length > 0) {
    const parent = folderId ? `/items/${encodeURIComponent(folderId)}` : '/root';
    return `${base}${parent}/search(q='${encodeURIComponent(search)}')`;
  }

  if (folderId && folderId.length > 0) {
    return `${base}/items/${encodeURIComponent(folderId)}/children`;
  }

  return `${base}/root/children`;
}

function extractSkipToken(nextLink: string | undefined): string | undefined {
  if (!nextLink) return undefined;
  try {
    const url = new URL(nextLink);
    return url.searchParams.get('$skiptoken') ?? undefined;
  } catch {
    return undefined;
  }
}

function mapListPayload(data: unknown): OneDriveListFilesResult {
  if (typeof data !== 'object' || data === null) {
    return { files: [] };
  }

  const raw = data as {
    value?: unknown[];
    '@odata.nextLink'?: string;
  };

  const files: OneDriveListFilesResult['files'] = [];
  if (Array.isArray(raw.value)) {
    for (const item of raw.value) {
      if (typeof item !== 'object' || item === null) continue;
      const o = item as Record<string, unknown>;
      const id = o.id;
      const name = o.name;
      if (typeof id !== 'string' || typeof name !== 'string') continue;

      const file = o.file as Record<string, unknown> | undefined;
      const mimeType =
        typeof file?.mimeType === 'string' ? file.mimeType : 'application/octet-stream';
      const isFolder = ONEDRIVE_FOLDER_FACET_KEY in o;

      const size = o.size;
      const lastModifiedDateTime = o.lastModifiedDateTime;
      const webUrl = o.webUrl;

      files.push({
        id,
        name,
        mimeType: isFolder ? 'folder' : mimeType,
        isFolder,
        ...(typeof size === 'number' ? { size } : {}),
        ...(typeof lastModifiedDateTime === 'string' ? { lastModifiedDateTime } : {}),
        ...(typeof webUrl === 'string' ? { webUrl } : {}),
      });
    }
  }

  const skipToken = extractSkipToken(raw['@odata.nextLink']);

  return {
    files,
    ...(skipToken ? { skipToken } : {}),
  };
}

export async function listFilesService(
  userId: string,
  workspaceId: string,
  input: {
    folder_id?: string;
    skip_token?: string;
    microsoft_account_id?: string;
    search?: string;
  },
): Promise<OneDriveListFilesResult> {
  const { accessToken } = await getGraphAccessToken(
    userId,
    workspaceId,
    input.microsoft_account_id,
  );

  const url = buildListUrl(input.folder_id, input.search);

  const params: Record<string, string> = {
    $top: '100',
    $select: 'id,name,file,folder,size,lastModifiedDateTime,webUrl,parentReference',
  };

  if (input.skip_token) {
    params.$skiptoken = input.skip_token;
  }

  try {
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      params,
      validateStatus: () => true,
    });

    return mapListPayload(data);
  } catch (err) {
    logger.error(err, 'Error listing files in OneDrive');
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
}

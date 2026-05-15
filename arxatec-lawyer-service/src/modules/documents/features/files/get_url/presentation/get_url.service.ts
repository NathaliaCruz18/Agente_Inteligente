import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getSignedUrl } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { findFileByIdForUrl } from '../data/get_url.repository';

export const getFileUrlService = async (fileId: string, workspaceId: string) => {
  const file = await findFileByIdForUrl(fileId, workspaceId);
  if (!file)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  const signedUrl = await getSignedUrl(file.key);

  return {
    id: file.id,
    url: signedUrl,
  };
};

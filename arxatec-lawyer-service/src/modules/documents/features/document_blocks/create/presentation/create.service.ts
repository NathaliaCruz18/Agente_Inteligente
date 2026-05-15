import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  createDocumentBlocks,
  findLatestDocumentBlockByFileId,
  checkFileExistsInWorkspace,
} from '../data/create.repository';
import { DocumentSchema } from '../../../../../../types/';

export const createDocumentBlockService = async (
  fileId: string,
  workspaceId: string,
  schema: DocumentSchema,
) => {
  const file = await checkFileExistsInWorkspace(fileId, workspaceId);
  if (!file) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const latestDocBlock = await findLatestDocumentBlockByFileId(fileId);
  const nextVersion = latestDocBlock ? latestDocBlock.version + 1 : 1;

  return createDocumentBlocks(fileId, schema, nextVersion);
};

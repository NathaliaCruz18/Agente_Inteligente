import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findDocumentBlocksByFileId,
  updateDocumentBlocksSchema,
  checkFileExistsInWorkspace,
} from '../data/delete.repository';
import { DocumentBlock, DocumentSchema } from '../../../../../../types/';

export const deleteDocumentBlockService = async (
  fileId: string,
  workspaceId: string,
  blockId: string,
) => {
  const file = await checkFileExistsInWorkspace(fileId, workspaceId);
  if (!file) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const documentBlocks = await findDocumentBlocksByFileId(fileId);
  if (!documentBlocks) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCKS_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const currentSchema = Array.isArray(documentBlocks.schema)
    ? (documentBlocks.schema as unknown as DocumentBlock[])
    : [];

  const updatedSchema = currentSchema.filter((b: DocumentBlock) => b.id !== blockId);

  if (updatedSchema.length === currentSchema.length) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCK_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return updateDocumentBlocksSchema(fileId, updatedSchema as unknown as DocumentSchema);
};

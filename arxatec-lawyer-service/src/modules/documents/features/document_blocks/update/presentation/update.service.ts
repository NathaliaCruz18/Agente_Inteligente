import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findDocumentBlocksByFileId,
  updateDocumentBlocksSchema,
  checkFileExistsInWorkspace,
} from '../data/update.repository';
import { DocumentBlock, DocumentSchema } from '../../../../../../types/';

export const updateDocumentBlockService = async (
  fileId: string,
  workspaceId: string,
  blockId: string,
  blockData: Partial<DocumentBlock>,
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

  const currentSchema = (Array.isArray(documentBlocks.schema)
    ? documentBlocks.schema
    : []) as unknown as DocumentBlock[];

  const blockIndex = currentSchema.findIndex((b: DocumentBlock) => b.id === blockId);

  if (blockIndex === -1) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCK_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const updatedBlock: DocumentBlock = {
    ...currentSchema[blockIndex],
    ...blockData,
    id: blockId, // Ensure ID remains the same
  };

  const updatedSchema: DocumentBlock[] = [...currentSchema];
  updatedSchema[blockIndex] = updatedBlock;

  return updateDocumentBlocksSchema(fileId, updatedSchema as unknown as DocumentSchema);
};

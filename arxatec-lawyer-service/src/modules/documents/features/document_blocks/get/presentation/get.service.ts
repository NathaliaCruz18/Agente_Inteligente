import { findDocumentBlocksByFileId } from '../data/get.repository';

export const getDocumentBlocksService = async (fileId: string, workspaceId: string) => {
  const documentBlocks = await findDocumentBlocksByFileId(fileId, workspaceId);

  return documentBlocks;
};

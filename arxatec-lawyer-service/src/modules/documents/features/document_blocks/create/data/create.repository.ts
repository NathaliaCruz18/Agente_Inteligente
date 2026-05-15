import prisma from '../../../../../../config/prisma_client';
import { DocumentSchema } from '../../../../../../types/';

export const findLatestDocumentBlockByFileId = async (fileId: string) => {
  return prisma.document_blocks.findFirst({
    where: { file_id: fileId },
    orderBy: { version: 'desc' },
  });
};

export const createDocumentBlocks = async (
  fileId: string,
  schema: DocumentSchema,
  version: number = 1,
) => {
  return prisma.document_blocks.create({
    data: {
      file_id: fileId,
      schema: schema as never,
      version: version,
    },
  });
};

export const updateDocumentBlocksSchema = async (fileId: string, schema: DocumentSchema) => {
  const latest = await prisma.document_blocks.findFirst({
    where: { file_id: fileId },
    orderBy: { version: 'desc' },
  });

  if (!latest) return null;

  return prisma.document_blocks.update({
    where: { id: latest.id },
    data: {
      schema: schema as never,
      version: { increment: 1 },
    },
  });
};

export const checkFileExistsInWorkspace = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
  });
};

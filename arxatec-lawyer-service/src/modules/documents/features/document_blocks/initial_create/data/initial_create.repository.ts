import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import { ModuleFiles } from '../../../../../../types';

export const createDocumentFile = async (
  name: string,
  workspaceId: string,
  module: ModuleFiles = 'unit',
  folderId?: string | null,
) => {
  const mimeType = 'application/vnd.arxatec.document+json';

  const defaultSchema = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [{ type: 'text', text: name }],
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Empieza a escribir tu documento legal aquí...',
          },
        ],
      },
    ],
  };

  return prisma.$transaction(async (tx) => {
    const file = await tx.files.create({
      data: {
        name: name,
        workspace_id: workspaceId,
        mime_type: mimeType,
        size: 0,
        key: '',
        module: toPrismaModuleFile(module),
      },
    });

    await tx.document_blocks.create({
      data: {
        file_id: file.id,
        schema: defaultSchema as never,
        version: 1,
      },
    });

    if (folderId) {
      await tx.file_folders.create({
        data: {
          file_id: file.id,
          folder_id: folderId,
        },
      });
    }

    return file;
  });
};

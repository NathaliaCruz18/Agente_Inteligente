import prisma from '../../../../../../config/prisma_client';
import type { PrismaTransactionClient } from '../../../../../../infrastructure/prisma';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { ModuleFiles } from '../../../../../../types';

export function createDraftContactRow(
  tx: PrismaTransactionClient,
  params: { workspace_id: string },
) {
  return tx.contacts.create({
    data: {
      workspace_id: params.workspace_id,
      is_draft: true,
    },
    select: { id: true },
  });
}

export function createFolderRow(
  tx: PrismaTransactionClient,
  params: { workspace_id: string; name: string; module: ModuleFiles },
) {
  return tx.folders.create({
    data: {
      workspace_id: params.workspace_id,
      name: params.name,
      parent_id: null,
      module: toPrismaModuleFile(params.module),
    },
    select: { id: true },
  });
}

export function persistDraftContactWithAttachmentsFolder(params: {
  workspace_id: string;
  module: ModuleFiles;
}) {
  return prisma.$transaction(async (tx) => {
    const contact = await createDraftContactRow(tx, {
      workspace_id: params.workspace_id,
    });

    const folder = await createFolderRow(tx, {
      workspace_id: params.workspace_id,
      name: ` - ${contact.id}`,
      module: params.module,
    });

    await tx.folders.update({
      where: { id: folder.id },
      data: { contact_id: contact.id },
    });

    return { contact_id: contact.id, folder_id: folder.id };
  });
}
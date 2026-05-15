import prisma from '../../../../../../config/prisma_client';
import { MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure';

type Tx = Omit<
  typeof prisma,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function findConversation(id: string, workspaceId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
      folder_id: true,
    },
  });
}

export type ConversationFileForDelete = {
  id: string;
  key: string;
  size: number | null;
};

async function collectFolderSubtreeIds(rootFolderId: string): Promise<string[]> {
  const result: string[] = [];
  let frontier: string[] = [rootFolderId];

  while (frontier.length > 0) {
    result.push(...frontier);
    const children = await prisma.folders.findMany({
      where: { parent_id: { in: frontier } },
      select: { id: true },
    });
    frontier = children.map((c) => c.id);
  }

  return result;
}

/** Archivos que solo pertenecen a esa jerarquía de carpetas (no comparten otra ubicación). */
async function findFilesExclusiveToFolderTree(
  workspaceId: string,
  folderIds: string[],
): Promise<ConversationFileForDelete[]> {
  if (folderIds.length === 0) return [];

  return prisma.files.findMany({
    where: {
      workspace_id: workspaceId,
      module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
      file_folders: {
        some: { folder_id: { in: folderIds } },
        every: { folder_id: { in: folderIds } },
      },
    },
    select: {
      id: true,
      key: true,
      size: true,
    },
  });
}

/** Adjuntos ligados solo a mensajes de esta conversación (p. ej. sin carpeta aún). */
async function findMessageLinkedAssistantFiles(
  conversationId: string,
): Promise<ConversationFileForDelete[]> {
  const messageFileIds = (
    await prisma.assistant_message_files.findMany({
      where: {
        message: {
          conversation_id: conversationId,
        },
      },
      select: { file_id: true },
      distinct: ['file_id'],
    })
  ).map((row) => row.file_id);

  if (messageFileIds.length === 0) return [];

  return prisma.files.findMany({
    where: {
      module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
      NOT: {
        file_folders: {
          some: {
            folder: { task_id: { not: null } },
          },
        },
      },
      id: { in: messageFileIds },
      assistant_message_files: {
        every: {
          message: {
            conversation_id: conversationId,
          },
        },
      },
    },
    select: {
      id: true,
      key: true,
      size: true,
    },
  });
}

export async function findAssistantConversationFilesForDeletion(
  conversationId: string,
  workspaceId: string,
  folderId: string | null,
): Promise<ConversationFileForDelete[]> {
  const byId = new Map<string, ConversationFileForDelete>();

  if (folderId) {
    const folderIds = await collectFolderSubtreeIds(folderId);
    const fromFolder = await findFilesExclusiveToFolderTree(workspaceId, folderIds);
    for (const f of fromFolder) {
      byId.set(f.id, f);
    }
  }

  const fromMessages = await findMessageLinkedAssistantFiles(conversationId);
  for (const f of fromMessages) {
    byId.set(f.id, f);
  }

  return Array.from(byId.values());
}

export async function findFileAssetKeysByFileIds(fileIds: string[]): Promise<string[]> {
  if (fileIds.length === 0) return [];

  const rows = await prisma.file_assets.findMany({
    where: { file_id: { in: fileIds } },
    select: { key: true },
  });

  return rows.map((r) => r.key).filter((k): k is string => Boolean(k && k.length > 0));
}

async function deleteFolderDescendants(tx: Tx, folderId: string) {
  const children = await tx.folders.findMany({
    where: { parent_id: folderId },
    select: { id: true },
  });

  for (const child of children) {
    await deleteFolderDescendants(tx, child.id);
  }

  await tx.folders.delete({
    where: { id: folderId },
  });
}

export async function deleteConversationRecord(
  conversationId: string,
  workspaceId: string,
  folderId: string | null,
  filesToDelete: ConversationFileForDelete[],
) {
  return prisma.$transaction(async (tx) => {
    await tx.assistant_conversations.delete({
      where: { id: conversationId },
      select: { id: true },
    });

    const fileIds = filesToDelete.map((f) => f.id);

    if (fileIds.length > 0) {
      await tx.file_folders.deleteMany({
        where: { file_id: { in: fileIds } },
      });

      await tx.document_blocks.deleteMany({
        where: { file_id: { in: fileIds } },
      });

      await tx.files.deleteMany({
        where: {
          id: { in: fileIds },
        },
      });

      const totalSize = filesToDelete.reduce((acc, file) => acc + (file.size ?? 0), 0);
      if (totalSize > 0) {
        await tx.workspaces.update({
          where: { id: workspaceId },
          data: {
            storage_used: {
              decrement: totalSize,
            },
          },
        });
      }
    }

    if (folderId) {
      const root = await tx.folders.findFirst({
        where: {
          id: folderId,
          workspace_id: workspaceId,
          module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
        },
        select: { id: true },
      });
      if (root) {
        await deleteFolderDescendants(tx, folderId);
      }
    } else {
      await tx.folders.deleteMany({
        where: {
          workspace_id: workspaceId,
          module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
          parent_id: null,
          name: {
            endsWith: ` - ${conversationId}`,
          },
          children: {
            none: {},
          },
          file_folders: {
            none: {},
          },
        },
      });
    }
  });
}

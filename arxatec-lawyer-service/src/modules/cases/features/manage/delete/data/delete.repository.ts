import prisma from '../../../../../../config/prisma_client';

type CaseDeletionFile = {
  id: string;
  key: string;
  size: number | null;
};

type CaseDeletionFileAsset = {
  id: string;
  file_id: string;
  key: string;
  size: number | null;
};

export async function findCase(id: string, workspaceId: string) {
  return prisma.cases.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      status: true,
      created_by_user_id: true,
    },
  });
}

export async function findFilesForCaseDeletion(
  caseId: string,
  workspaceId: string,
): Promise<CaseDeletionFile[]> {
  return prisma.files.findMany({
    where: {
      cases_id: caseId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      key: true,
      size: true,
    },
  });
}

export async function findFileAssetsForCaseDeletion(
  fileIds: string[],
  workspaceId: string,
): Promise<CaseDeletionFileAsset[]> {
  if (fileIds.length === 0) return [];

  return prisma.file_assets.findMany({
    where: {
      file_id: { in: fileIds },
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      file_id: true,
      key: true,
      size: true,
    },
  });
}

function sortCaseFolderIdsByDepthDesc(
  folders: { id: string; parent_id: string | null }[],
): string[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const depthMemo = new Map<string, number>();

  function depthOf(id: string): number {
    const memoizedDepth = depthMemo.get(id);
    if (memoizedDepth !== undefined) return memoizedDepth;

    const node = byId.get(id);
    if (!node || !node.parent_id || !byId.has(node.parent_id)) {
      depthMemo.set(id, 0);
      return 0;
    }

    const depth = 1 + depthOf(node.parent_id);
    depthMemo.set(id, depth);
    return depth;
  }

  for (const folder of folders) {
    depthOf(folder.id);
  }

  return folders
    .map((folder) => folder.id)
    .sort((a, b) => (depthMemo.get(b) ?? 0) - (depthMemo.get(a) ?? 0));
}

export async function deleteCaseRecordsAndDocumentTree(
  caseId: string,
  workspaceId: string,
  fileIds: string[],
  storageToRelease: bigint,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (fileIds.length > 0) {
      await tx.document_blocks.deleteMany({
        where: {
          file_id: { in: fileIds },
        },
      });

      await tx.file_assets.deleteMany({
        where: {
          file_id: { in: fileIds },
          workspace_id: workspaceId,
        },
      });

      await tx.files.deleteMany({
        where: {
          id: { in: fileIds },
          cases_id: caseId,
          workspace_id: workspaceId,
        },
      });
    }

    const caseFolders = await tx.folders.findMany({
      where: {
        cases_id: caseId,
        workspace_id: workspaceId,
      },
      select: {
        id: true,
        parent_id: true,
      },
    });

    for (const folderId of sortCaseFolderIdsByDepthDesc(caseFolders)) {
      await tx.folders.delete({
        where: { id: folderId },
      });
    }

    await tx.cases.delete({
      where: { id: caseId },
      select: { id: true },
    });

    if (storageToRelease > BigInt(0)) {
      const workspace = await tx.workspaces.findUnique({
        where: { id: workspaceId },
        select: { storage_used: true },
      });

      if (workspace) {
        const nextStorageUsed =
          workspace.storage_used > storageToRelease
            ? workspace.storage_used - storageToRelease
            : BigInt(0);

        await tx.workspaces.update({
          where: { id: workspaceId },
          data: {
            storage_used: nextStorageUsed,
          },
          select: { id: true },
        });
      }
    }
  });
}
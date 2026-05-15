import prisma from '../../../../../../config/prisma_client';

export type RestoreContactRow = {
  id: string;
  archived: boolean;
};

export function findById(
  id: string,
  workspaceId: string,
): Promise<RestoreContactRow | null> {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
      is_draft: false,
    },
    select: {
      id: true,
      archived: true,
    },
  });
}

export async function restoreContact(id: string): Promise<void> {
  await prisma.contacts.update({
    where: { id },
    data: { archived: false },
  });
}
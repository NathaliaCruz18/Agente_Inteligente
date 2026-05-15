import prisma from '../../../../../../config/prisma_client';

export function findById(
  id: string,
  workspaceId: string,
): Promise<{ id: string } | null> {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
      archived: false,
      is_draft: false,
    },
    select: {
      id: true,
    },
  });
}

export async function archiveContact(id: string): Promise<void> {
  await prisma.contacts.update({
    where: { id },
    data: { archived: true },
  });
}
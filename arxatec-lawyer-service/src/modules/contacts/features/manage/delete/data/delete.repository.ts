import prisma from '../../../../../../config/prisma_client';

export function findDeletableById(
  id: string,
  workspaceId: string,
): Promise<{ id: string } | null> {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
      is_draft: false,
    },
    select: {
      id: true,
    },
  });
}

export async function permanentlyDeleteContact(id: string): Promise<void> {
  await prisma.$transaction([
    prisma.cases.updateMany({
      where: { contact_id: id },
      data: { contact_id: null },
    }),
    prisma.contacts.delete({
      where: { id },
    }),
  ]);
}
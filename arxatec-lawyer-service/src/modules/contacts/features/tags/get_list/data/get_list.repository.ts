import prisma from '../../../../../../config/prisma_client';

export function findTagsByWorkspace(workspaceId: string) {
  return prisma.contact_tags.findMany({
    where: { workspace_id: workspaceId },
    select: { id: true, name: true, color: true, created_at: true, updated_at: true },
    orderBy: { name: 'asc' },
  });
}

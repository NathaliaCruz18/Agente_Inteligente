import prisma from '../../../../../../config/prisma_client';

export async function findTagByNameInsensitive(workspaceId: string, name: string) {
  return prisma.contact_tags.findFirst({
    where: {
      workspace_id: workspaceId,
      name: { equals: name, mode: 'insensitive' },
    },
    select: { id: true },
  });
}

export async function createTagRow(workspaceId: string, name: string, color?: string | null) {
  return prisma.contact_tags.create({
    data: {
      workspace_id: workspaceId,
      name,
      color: color ?? null,
    },
    select: { id: true, name: true, color: true, created_at: true, updated_at: true },
  });
}

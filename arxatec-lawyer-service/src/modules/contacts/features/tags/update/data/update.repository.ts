import prisma from '../../../../../../config/prisma_client';

export function findTagById(workspaceId: string, tagId: string) {
  return prisma.contact_tags.findFirst({
    where: { id: tagId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export async function findOtherTagWithName(
  workspaceId: string,
  excludeTagId: string,
  name: string,
) {
  return prisma.contact_tags.findFirst({
    where: {
      workspace_id: workspaceId,
      id: { not: excludeTagId },
      name: { equals: name, mode: 'insensitive' },
    },
    select: { id: true },
  });
}

export async function updateTagRow(
  workspaceId: string,
  tagId: string,
  data: { name?: string; color?: string | null },
) {
  return prisma.contact_tags.updateMany({
    where: { id: tagId, workspace_id: workspaceId },
    data,
  });
}

export function getUpdatedTag(workspaceId: string, tagId: string) {
  return prisma.contact_tags.findFirst({
    where: { id: tagId, workspace_id: workspaceId },
    select: { id: true, name: true, color: true, created_at: true, updated_at: true },
  });
}

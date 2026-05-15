import prisma from '../../../../../../config/prisma_client';

export async function deleteTag(workspaceId: string, tagId: string) {
  return prisma.contact_tags.deleteMany({
    where: { id: tagId, workspace_id: workspaceId },
  });
}

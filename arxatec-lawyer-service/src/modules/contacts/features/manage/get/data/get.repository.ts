import prisma from '../../../../../../config/prisma_client';

export function findById(id: string, workspaceId: string) {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      profile_image: true,
      full_name: true,
      email: true,
      phone: true,
      dni: true,
      created_at: true,
      archived: true,
      is_draft: true,
      custom_fields: {
        select: {
          id: true,
          type: true,
          title: true,
          description: true,
          value: true,
          created_at: true,
        },
        orderBy: { created_at: 'asc' },
      },
      tags: {
        select: { id: true, name: true, color: true },
        orderBy: { name: 'asc' },
      },
    },
  });
}

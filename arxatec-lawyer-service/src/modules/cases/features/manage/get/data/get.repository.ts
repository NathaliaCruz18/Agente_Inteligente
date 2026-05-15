import prisma from '../../../../../../config/prisma_client';

export function getCaseById(id: string, workspaceId: string) {
  return prisma.cases.findFirst({
    where: {
      workspace_id: workspaceId,
      ...(id.length === 36 ? { OR: [{ id }, { reference_code: id }] } : { reference_code: id }),
    },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      status: true,
      urgency: true,
      archived: true,
      created_by_user_id: true,
      contact_id: true,
      created_at: true,
      reference_code: true,
      created_by: {
        select: {
          user: {
            select: {
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
      folders: {
        where: {
          parent_id: null,
        },
        select: {
          id: true,
        },
      },
    },
  });
}

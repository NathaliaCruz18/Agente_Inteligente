import prisma from '../../../../../../config/prisma_client';

export const findNotesById = async (id: string, workspace_id: string) => {
  return await prisma.notes.findMany({
    where: {
      case: {
        workspace_id,
        ...(id.length === 36 ? { OR: [{ id }, { reference_code: id }] } : { reference_code: id }),
      },
    },
    select: {
      id: true,
      title: true,
      content: true,
      created_at: true,
    },
  });
};

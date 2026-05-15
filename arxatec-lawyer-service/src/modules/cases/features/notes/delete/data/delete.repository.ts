import prisma from '../../../../../../config/prisma_client';

export const findNoteById = async (id: string, workspace_id: string) => {
  return await prisma.notes.findFirst({
    where: {
      id,
      case: {
        workspace_id,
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

export const deleteNoteById = async (id: string) => {
  return await prisma.notes.delete({
    where: { id },
  });
};

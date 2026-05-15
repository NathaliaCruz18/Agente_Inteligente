import prisma from '../../../../../../config/prisma_client';
import { UpdateRequest } from '../domain/update.payload';

export async function updateNote(data: UpdateRequest, note_id: string) {
  return await prisma.notes.update({
    where: { id: note_id },
    data: {
      title: data.title,
      content: data.content,
    },
  });
}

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
    },
  });
};

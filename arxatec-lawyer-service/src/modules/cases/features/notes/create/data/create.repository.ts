import prisma from '../../../../../../config/prisma_client';
import { CreateRequest } from '../domain/create.payload';

export async function createNote(data: CreateRequest, case_id: string) {
  return await prisma.notes.create({
    data: {
      title: data.title,
      content: data.content,
      case_id,
    },
  });
}

export const findCaseById = async (id: string, workspace_id: string) => {
  return await prisma.cases.findFirst({
    where: {
      id,
      workspace_id,
    },
    select: {
      id: true,
      workspace_id: true,
    },
  });
};

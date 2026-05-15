import prisma from '../../../../../../config/prisma_client';
import type { CreateRepositoryInput } from '../domain/create.types';

export async function validateCaseBelongsToWorkspace(
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.cases.findFirst({
    where: { id: case_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function validateCaseEntityName(
  name: string,
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.case_entities.findFirst({
    where: { name, case_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function validateFilesBelongToCase(
  file_ids: string[],
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  if (file_ids.length === 0) return true;

  const unique_ids = Array.from(new Set(file_ids));

  const count = await prisma.files.count({
    where: {
      id: { in: unique_ids },
      cases_id: case_id,
      workspace_id,
    },
  });

  return count === unique_ids.length;
}

export async function createCaseEntity(
  data: CreateRepositoryInput,
  workspace_id: string,
): Promise<void> {
  await prisma.case_entities.create({
    data: {
      case_id: data.case_id,
      workspace_id,
      name: data.name,
      description: data.description,
      alias: data.alias,
      rol: data.rol,
      reference_file_ids: data.reference_file_ids,
      reference_pages: data.reference_pages,
    },
    select: { id: true },
  });
}

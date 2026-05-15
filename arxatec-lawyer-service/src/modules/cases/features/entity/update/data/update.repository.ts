import prisma from '../../../../../../config/prisma_client';
import type { UpdateCaseEntityRepositoryInput } from '../domain/update.types';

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

export async function validateCaseEntityExists(
  entity_id: string,
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.case_entities.findFirst({
    where: { id: entity_id, case_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function validateCaseEntityNameExists(
  name: string,
  case_id: string,
  workspace_id: string,
  exclude_entity_id: string,
): Promise<boolean> {
  const found = await prisma.case_entities.findFirst({
    where: {
      name,
      case_id,
      workspace_id,
      id: { not: exclude_entity_id },
    },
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
    where: { id: { in: unique_ids }, cases_id: case_id, workspace_id },
  });

  return count === unique_ids.length;
}

export async function updateCaseEntityForWorkspaceAndCase(
  entity_id: string,
  workspace_id: string,
  case_id: string,
  data: UpdateCaseEntityRepositoryInput,
): Promise<number> {
  const result = await prisma.case_entities.updateMany({
    where: { id: entity_id, workspace_id, case_id },
    data,
  });

  return result.count;
}

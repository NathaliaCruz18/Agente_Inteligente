import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';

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

export async function getCaseEntityById(
  entity_id: string,
  case_id: string,
  workspace_id: string,
): Promise<CaseEntity | null> {
  return prisma.case_entities.findFirst({
    where: { id: entity_id, case_id, workspace_id },
    select: {
      id: true,
      case_id: true,
      workspace_id: true,

      name: true,
      description: true,
      alias: true,
      rol: true,

      reference_file_ids: true,
      reference_pages: true,

      created_at: true,
      updated_at: true,
    },
  });
}

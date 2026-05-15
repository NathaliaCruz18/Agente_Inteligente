import prisma from '../../../../../../config/prisma_client';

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

export async function deleteCaseEntityById(
  entity_id: string,
  case_id: string,
  workspace_id: string,
): Promise<number> {
  const result = await prisma.case_entities.deleteMany({
    where: { id: entity_id, case_id, workspace_id },
  });

  return result.count;
}

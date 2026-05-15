import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';

type CaseEntityListFilters = {
  search?: string;
};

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

function buildWhere(case_id: string, workspace_id: string, filters: CaseEntityListFilters) {
  const search = filters.search?.trim();

  return {
    case_id,
    workspace_id,
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
            { rol: { contains: search, mode: 'insensitive' as const } },
            { alias: { has: search } },
          ],
        }
      : {}),
  };
}

export function countCaseEntities(
  case_id: string,
  workspace_id: string,
  filters: CaseEntityListFilters,
): Promise<number> {
  return prisma.case_entities.count({
    where: buildWhere(case_id, workspace_id, filters),
  });
}

export function findCaseEntities(
  case_id: string,
  workspace_id: string,
  skip: number,
  take: number,
  filters: CaseEntityListFilters,
): Promise<CaseEntity[]> {
  return prisma.case_entities.findMany({
    where: buildWhere(case_id, workspace_id, filters),
    orderBy: { created_at: 'desc' },
    skip,
    take,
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

/**
 * Devuelve un mapa file_id -> name para los ids dados (solo existentes en files).
 */
export function getFileNamesByIds(fileIds: string[]): Promise<Map<string, string>> {
  const uniqueIds = [...new Set(fileIds)].filter(Boolean);
  if (uniqueIds.length === 0) {
    return Promise.resolve(new Map());
  }
  return prisma.files
    .findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, name: true },
    })
    .then((rows) => new Map(rows.map((f) => [f.id, f.name])));
}

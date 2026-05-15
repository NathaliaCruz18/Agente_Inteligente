import prisma from '../../../../../../config/prisma_client';
import { CaseTimeline } from '../../../../../../types';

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

function buildWhere(
  case_id: string,
  workspace_id: string,
): { case_id: string; workspace_id: string } {
  return { case_id, workspace_id };
}

export async function countCaseTimeline(case_id: string, workspace_id: string): Promise<number> {
  return prisma.case_timeline.count({
    where: buildWhere(case_id, workspace_id),
  });
}

export async function getFileNamesByIds(file_ids: string[]): Promise<Map<string, string>> {
  if (file_ids.length === 0) return new Map();
  const files = await prisma.files.findMany({
    where: { id: { in: file_ids } },
    select: { id: true, name: true },
  });
  return new Map(files.map((f) => [f.id, f.name]));
}

export async function findCaseTimeline(
  case_id: string,
  workspace_id: string,
  skip: number,
  take: number,
): Promise<CaseTimeline[]> {
  const rows = await prisma.case_timeline.findMany({
    where: buildWhere(case_id, workspace_id),
    orderBy: { created_at: 'desc' },
    skip,
    take,
    select: {
      id: true,
      case_id: true,
      workspace_id: true,
      file_id: true,
      date_iso: true,
      precision: true,
      title: true,
      description: true,
      participants: true,
      page: true,
      evidence: true,
      fingerprint: true,
      created_at: true,
      updated_at: true,
    },
  });

  return rows;
}

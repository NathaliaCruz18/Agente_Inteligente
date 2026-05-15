import prisma from '../../../../../../config/prisma_client';
import { CaseSummaryListItem } from '../../../../../../types';

export async function findCaseSummaryByWorkspace(
  idOrCode: string,
  workspace_id: string,
): Promise<CaseSummaryListItem[]> {
  const caseFound = await prisma.cases.findFirst({
    where: {
      workspace_id,
      ...(idOrCode.length === 36
        ? { OR: [{ id: idOrCode }, { reference_code: idOrCode }] }
        : { reference_code: idOrCode }),
    },
    select: { id: true },
  });

  if (!caseFound) return [];

  return prisma.case_summary.findMany({
    where: {
      case_id: caseFound.id,
      workspace_id,
    },
    orderBy: {
      created_at: 'desc',
    },
    select: {
      id: true,
      case_id: true,
      workspace_id: true,
      version: true,
      created_at: true,
      updated_at: true,
    },
  });
}

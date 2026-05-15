import prisma from '../../../../../../config/prisma_client';
import { CaseSummary } from '../../../../../../types';

export async function findCaseSummaryById(
  case_id: string,
  id: string,
  workspace_id: string,
): Promise<CaseSummary | null> {
  return prisma.case_summary.findFirst({
    where: {
      case_id,
      id,
      workspace_id,
    },
    select: {
      id: true,
      case_id: true,
      workspace_id: true,
      summary: true,
      version: true,
      created_at: true,
      updated_at: true,
    },
  });
}

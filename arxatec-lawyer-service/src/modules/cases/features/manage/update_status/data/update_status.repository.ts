import prisma from '../../../../../../config/prisma_client';
import { CaseStatus } from '../../../../../../types';

export type FoundCase = {
  id: string;
  status: CaseStatus;
  archived: boolean;
  created_by_user_id: string | null;
};

export async function findCaseById(id: string, workspaceId: string): Promise<FoundCase | null> {
  return prisma.cases.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      status: true,
      archived: true,
      created_by_user_id: true,
    },
  });
}

export async function updateStatus(params: { caseId: string; newStatus: CaseStatus }) {
  const { caseId, newStatus } = params;

  return prisma.cases.update({
    where: { id: caseId },
    data: { status: newStatus },
  });
}

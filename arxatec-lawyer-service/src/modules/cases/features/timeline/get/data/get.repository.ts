import prisma from '../../../../../../config/prisma_client';
import { caseTimelineSelect } from '../../../../../../types';
import type { CaseTimeline } from '../../../../../../types';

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

export async function findCaseTimelineById(
  case_id: string,
  workspace_id: string,
  case_timeline_id: string,
): Promise<CaseTimeline | null> {
  const row = await prisma.case_timeline.findFirst({
    where: {
      id: case_timeline_id,
      case_id,
      workspace_id,
    },
    select: caseTimelineSelect,
  });

  return row;
}

import prisma from '../../../../../../config/prisma_client';
import { caseTimelineSelect } from '../../../../../../types';
import type { CaseTimeline, TimelineDatePrecision } from '../../../../../../types';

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

export async function getTimelineById(
  case_timeline_id: string,
  case_id: string,
  workspace_id: string,
): Promise<CaseTimeline | null> {
  const row = await prisma.case_timeline.findFirst({
    where: { id: case_timeline_id, case_id, workspace_id },
    select: caseTimelineSelect,
  });

  return row;
}

export async function validateTimelineFingerprintExistsExcludingId(
  case_id: string,
  fingerprint: string,
  workspace_id: string,
  exclude_id: string,
): Promise<boolean> {
  const found = await prisma.case_timeline.findFirst({
    where: {
      case_id,
      workspace_id,
      fingerprint,
      id: { not: exclude_id },
    },
    select: { id: true },
  });

  return found !== null;
}

type UpdateTimelineRowInput = {
  id: string;
  date_iso: string | null;
  precision: TimelineDatePrecision;
  title: string;
  description: string;
  participants: string[];
  page: number | null;
  evidence: string | null;
  fingerprint: string;
};

export async function updateTimelineRow(data: UpdateTimelineRowInput): Promise<void> {
  await prisma.case_timeline.update({
    where: { id: data.id },
    data: {
      date_iso: data.date_iso,
      precision: data.precision,
      title: data.title,
      description: data.description,
      participants: data.participants,
      page: data.page,
      evidence: data.evidence,
      fingerprint: data.fingerprint,
    },
    select: { id: true },
  });
}

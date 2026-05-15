import prisma from '../../../../../../config/prisma_client';
import { TimelineDatePrecision } from '../../../../../../types';

export type CreateCaseTimelineInput = {
  case_id: string;
  file_id?: string | null;

  date_iso?: string | null;
  precision?: TimelineDatePrecision;

  title: string;
  description: string;
  participants: string[];

  page?: number | null;
  evidence?: string | null;

  fingerprint: string;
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

export async function validateTimelineFingerprintExists(
  case_id: string,
  fingerprint: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.case_timeline.findFirst({
    where: { case_id, fingerprint, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function createCaseTimeline(
  data: CreateCaseTimelineInput,
  workspace_id: string,
): Promise<void> {
  await prisma.case_timeline.create({
    data: {
      case_id: data.case_id,
      workspace_id,

      file_id: data.file_id ?? null,

      date_iso: data.date_iso ?? null,
      precision: data.precision ?? 'unknown',

      title: data.title,
      description: data.description,
      participants: data.participants ?? [],

      page: data.page ?? null,
      evidence: data.evidence ?? null,

      fingerprint: data.fingerprint,
    },
    select: { id: true },
  });
}

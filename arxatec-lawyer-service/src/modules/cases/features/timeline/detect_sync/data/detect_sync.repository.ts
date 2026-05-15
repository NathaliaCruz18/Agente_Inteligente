import prisma from '../../../../../../config/prisma_client';

export async function getCaseWorkspaceId(case_id: string) {
  return prisma.cases.findFirst({
    where: { id: case_id },
    select: { workspace_id: true },
  });
}

const caseTimelineSelect = {
  id: true,
  date_iso: true,
  precision: true,
  title: true,
  description: true,
  participants: true,
  page: true,
  evidence: true,
  fingerprint: true,
  file_id: true,
  created_at: true,
  updated_at: true,
} as const;

export async function listCaseTimeline(case_id: string, workspace_id: string) {
  return prisma.case_timeline.findMany({
    where: { case_id, workspace_id },
    orderBy: { created_at: 'desc' },
    select: caseTimelineSelect,
  });
}

export type IncomingTimelineEvent = {
  date_iso?: string | null;
  precision: 'day' | 'month' | 'year' | 'unknown';
  title: string;
  description: string;
  participants: string[];
  page?: number | null;
  evidence?: string | null;
  fingerprint: string;
};

export async function replaceTimelineByFileOrMerge(params: {
  case_id: string;
  workspace_id: string;
  file_id?: string;
  events: IncomingTimelineEvent[];
}) {
  const { case_id, workspace_id, file_id, events } = params;

  await prisma.$transaction(async (tx) => {
    if (file_id) {
      await tx.case_timeline.deleteMany({
        where: { case_id, workspace_id, file_id },
      });
    }

    if (events.length === 0) return;

    await tx.case_timeline.createMany({
      data: events.map((e) => ({
        case_id,
        workspace_id,
        file_id: file_id ?? null,

        date_iso: e.date_iso ?? null,
        precision: e.precision,

        title: e.title,
        description: e.description,
        participants: e.participants ?? [],

        page: e.page ?? null,
        evidence: e.evidence ?? null,

        fingerprint: e.fingerprint,
      })),
      skipDuplicates: true,
    });
  });
}

import prisma from '../../../../../../config/prisma_client';
import { CaseSummary } from '../../../../../../types';

export async function findCaseById(
  case_id: string,
  workspace_id: string,
): Promise<{ id: string } | null> {
  return prisma.cases.findFirst({
    where: {
      id: case_id,
      workspace_id,
    },
    select: {
      id: true,
    },
  });
}

export async function findCaseSummaryByCaseId(
  case_id: string,
  workspace_id: string,
): Promise<{ id: string } | null> {
  return prisma.case_summary.findFirst({
    where: {
      case_id,
      workspace_id,
    },
    select: {
      id: true,
    },
  });
}

type CreateCaseSummaryInput = {
  case_id: string;
  workspace_id: string;
  summary: string;
};

export async function createCaseSummary(data: CreateCaseSummaryInput): Promise<CaseSummary> {
  return prisma.$transaction(async (tx) => {
    const latestSummary = await tx.case_summary.findFirst({
      where: {
        case_id: data.case_id,
        workspace_id: data.workspace_id,
      },
      orderBy: {
        version: 'desc',
      },
      select: {
        version: true,
      },
    });

    const nextVersion = (latestSummary?.version ?? 0) + 1;

    return tx.case_summary.create({
      data: {
        case_id: data.case_id,
        workspace_id: data.workspace_id,
        summary: data.summary,
        version: nextVersion,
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
  });
}

export async function getTasksByCase(case_id: string) {
  return prisma.tasks.findMany({
    where: {
      case_id,
    },
    select: {
      title: true,
      description: true,
    },
  });
}

export async function getNotesByCase(case_id: string) {
  return prisma.notes.findMany({
    where: {
      case_id,
    },
    select: {
      title: true,
      content: true,
    },
  });
}

export async function getEventsByCase(case_id: string, workspace_id: string) {
  return prisma.calendar_events.findMany({
    where: {
      case_id,
      workspace_id,
    },
    select: {
      title: true,
      description: true,
      start_date: true,
      end_date: true,
      location: true,
    },
  });
}

export async function getCaseWithClient(case_id: string, workspace_id: string) {
  return prisma.cases.findFirst({
    where: {
      id: case_id,
      workspace_id,
    },
    include: {
      contact: true,
    },
  });
}

export async function getUserDetails(user_id: string) {
  return prisma.users.findFirst({
    where: {
      id: user_id,
    },
    include: {
      user_details: true,
    },
  });
}

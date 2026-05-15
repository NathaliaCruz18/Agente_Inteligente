import prisma from '../../../../../../config/prisma_client';
import { CaseCategory, CaseStatus, CaseUrgency } from '../../../../../../types';
import {
  toPrismaCaseCategory,
  toPrismaCaseStatus,
  toPrismaCaseUrgency,
} from '../../../../../../infrastructure/mappers';

type Filters = {
  search?: string;
  category?: CaseCategory;
  status?: CaseStatus;
  urgency?: CaseUrgency;
  contact_id?: string;
  archivedOnly?: boolean;
};

const buildWhere = (workspaceId: string, filters: Filters) => {
  return {
    archived: filters.archivedOnly === true,
    workspace_id: workspaceId,
    ...(filters.search && {
      title: { contains: filters.search, mode: 'insensitive' as const },
    }),
    ...(filters.category && { category: toPrismaCaseCategory(filters.category) }),
    ...(filters.status && { status: toPrismaCaseStatus(filters.status) }),
    ...(filters.urgency && { urgency: toPrismaCaseUrgency(filters.urgency) }),
    ...(filters.contact_id && { contact_id: filters.contact_id }),
  };
};

export function countCases(workspaceId: string, filters: Filters) {
  return prisma.cases.count({
    where: buildWhere(workspaceId, filters),
  });
}

export function findCases(workspaceId: string, skip: number, take: number, filters: Filters) {
  return prisma.cases.findMany({
    where: buildWhere(workspaceId, filters),
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      title: true,
      status: true,
      category: true,
      created_at: true,
      urgency: true,
      description: true,
      created_by_user_id: true,
      contact_id: true,
      reference_code: true,
      created_by: {
        select: {
          user: {
            select: {
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
    },
    skip,
    take,
  });
}

import prisma from '../../../../../../config/prisma_client';
import type { UpdateRequest } from '../domain/update.payload';
import type { CaseUpdateData } from '../domain/update.types';
import {
  toPrismaCaseCategory,
  toPrismaCaseStatus,
  toPrismaCaseUrgency,
} from '../../../../../../infrastructure/mappers';

export function getCaseById(caseId: string, workspaceId: string) {
  return prisma.cases.findFirst({
    where: {
      id: caseId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      category: true,
      archived: true,
      created_by_user_id: true,
      contact_id: true,
    },
  });
}

export async function updateCase(caseId: string, updatesCase: UpdateRequest) {
  return prisma.$transaction(async (tx) => {
    const updateData: CaseUpdateData = {};

    if (updatesCase.title !== undefined) {
      updateData.title = updatesCase.title;
    }

    if (updatesCase.description !== undefined) {
      updateData.description = updatesCase.description;
    }

    if (updatesCase.category !== undefined) {
      updateData.category = toPrismaCaseCategory(updatesCase.category);
    }

    if (updatesCase.urgency !== undefined) {
      updateData.urgency = toPrismaCaseUrgency(updatesCase.urgency);
    }

    if (updatesCase.status !== undefined) {
      updateData.status = toPrismaCaseStatus(updatesCase.status);
    }

    if (updatesCase.reference_code !== undefined) {
      updateData.reference_code = updatesCase.reference_code;
    }

    if (updatesCase.contact_id !== undefined) {
      updateData.contact =
        updatesCase.contact_id === null
          ? { disconnect: true }
          : { connect: { id: updatesCase.contact_id } };
    }

    return tx.cases.update({
      where: { id: caseId },
      data: updateData,
    });
  });
}

export function lawyerOwnsContact(contactId: string, workspaceId: string) {
  return prisma.contacts.findFirst({
    where: {
      id: contactId,
      workspace_id: workspaceId,
      archived: false,
    },
  });
}
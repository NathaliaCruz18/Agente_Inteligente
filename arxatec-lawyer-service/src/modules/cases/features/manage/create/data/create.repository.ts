import prisma from '../../../../../../config/prisma_client';
import { CaseCategory, CaseStatus, CaseUrgency, MODULES_FILES } from '../../../../../../types';

interface CreateCase {
  title: string;
  description: string;
  category: CaseCategory;
  urgency: CaseUrgency;
  status: CaseStatus;
  reference_code?: string;
  contact?: string;
  user_id: string;
  workspace_id: string;
}

export function createCase(data: CreateCase) {
  const contactId = data.contact ? { connect: { id: data.contact } } : undefined;

  return prisma.cases.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      urgency: data.urgency,
      status: data.status,
      reference_code: data.reference_code || undefined,
      contact: contactId,
      workspace: { connect: { id: data.workspace_id } },
      created_by: { connect: { user_id: data.user_id } },
    },
  });
}

export function createFolder(workspaceId: string, caseId: string, caseTitle: string) {
  return prisma.folders.create({
    data: {
      name: caseTitle,
      workspace: { connect: { id: workspaceId } },
      module: MODULES_FILES.CASES,
      cases: { connect: { id: caseId } },
    },
  });
}

export function findContactByIdForLawyer(contactId?: string, workspaceId?: string) {
  return prisma.contacts.findFirst({
    where: {
      id: contactId,
      archived: false,
      workspace: { id: workspaceId },
    },
  });
}
export async function getWorkspaceCaseCapacity(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      subscription: {
        select: {
          plan: {
            select: {
              cases_limit: true,
            },
          },
        },
      },
      _count: {
        select: {
          cases: {
            where: {
              archived: false,
            },
          },
        },
      },
    },
  });
}

export function linkFilesToCase(
  caseId: string,
  fileIds: string[],
  workspaceId: string,
) {
  return prisma.files.updateMany({
    where: {
      id: { in: fileIds },
      workspace_id: workspaceId,
    },
    data: {
      cases_id: caseId,
    },
  });
}

export function linkFilesToFolder(folderId: string, fileIds: string[]) {
  return prisma.file_folders.createMany({
    data: fileIds.map((fileId) => ({
      file_id: fileId,
      folder_id: folderId,
    })),
    skipDuplicates: true,
  });
}

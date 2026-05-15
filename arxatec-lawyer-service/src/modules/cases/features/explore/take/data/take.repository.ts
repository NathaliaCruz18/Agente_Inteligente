import prisma from '../../../../../../config/prisma_client';
import { CaseCategory, CaseStatus, CaseUrgency, MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure';

interface CreateExternalClientArgs {
  full_name: string;
  phone?: string | null;
  dni?: string | null;
  email?: string | null;
  workspace_id: string;
  client_service_id?: string;
}

export function findExternalClientByServiceId(clientServiceId: string, workspaceId: string) {
  return prisma.contacts.findFirst({
    where: {
      id: clientServiceId,
      workspace_id: workspaceId,
      archived: false,
    },
  });
}

export function createExternalClient(args: CreateExternalClientArgs) {
  const { full_name, phone, dni, email, workspace_id } = args;
  return prisma.contacts.create({
    data: {
      ...(args.client_service_id && { id: args.client_service_id }),
      full_name,
      phone: phone ?? null,
      dni: dni ?? null,
      email: email ?? null,
      workspace: { connect: { id: workspace_id } },
    },
  });
}

interface CreateCaseArgs {
  title: string;
  description: string;
  category: CaseCategory;
  urgency: CaseUrgency;
  status: CaseStatus;
  reference_code: string;
  user_id: string;
  workspace_id: string;
  contact_id?: string;
}

export function createCase(args: CreateCaseArgs) {
  const contactId = args.contact_id ? { connect: { id: args.contact_id } } : undefined;

  return prisma.cases.create({
    data: {
      title: args.title,
      description: args.description,
      category: args.category,
      urgency: args.urgency,
      status: args.status,
      reference_code: args.reference_code,
      contact: contactId,
      workspace: { connect: { id: args.workspace_id } },
      created_by: { connect: { user_id: args.user_id } },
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

interface CreateFileArgs {
  name: string;
  workspaceId: string;
  key: string;
  caseId?: string;
  mime_type: string;
  size: number;
}

export function createFile(args: CreateFileArgs) {
  const casesConnect = args.caseId ? { cases: { connect: { id: args.caseId } } } : {};
  return prisma.files.create({
    data: {
      name: args.name,
      workspace: { connect: { id: args.workspaceId } },
      key: args.key,
      mime_type: args.mime_type,
      size: args.size,
      module: toPrismaModuleFile(MODULES_FILES.CASES),
      ...casesConnect,
    },
  });
}

export function createFileFolder(fileId: string, folderId: string) {
  return prisma.file_folders.create({
    data: {
      file_id: fileId,
      folder_id: folderId,
    },
  });
}

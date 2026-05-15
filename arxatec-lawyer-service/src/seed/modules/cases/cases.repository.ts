import prisma from '../../../config/prisma_client';
import { MODULES_FILES, CaseCategory, CaseStatus, CaseUrgency } from '../../../types';
import {
  toPrismaCaseCategory,
  toPrismaCaseStatus,
  toPrismaCaseUrgency,
} from '../../../infrastructure/mappers/cases';
import crypto from 'crypto';

interface CreateCaseData {
  title: string;
  description: string;
  urgency: CaseUrgency;
  category: CaseCategory;
  status: CaseStatus;
  is_public: boolean;
  created_by_user_id: string;
  workspace_id: string;
  contact_id?: string;
  reference_code?: string;
}

export async function createCase(data: CreateCaseData) {
  return prisma.cases.create({
    data: {
      title: data.title,
      description: data.description,
      urgency: toPrismaCaseUrgency(data.urgency),
      category: toPrismaCaseCategory(data.category),
      status: toPrismaCaseStatus(data.status),
      created_by_user_id: data.created_by_user_id,
      workspace_id: data.workspace_id,
      contact_id: data.contact_id,
      reference_code: data.reference_code ?? crypto.randomUUID(),
    },
  });
}

export async function createMultipleCases(casesData: CreateCaseData[]) {
  const createdCases = [];

  for (const caseData of casesData) {
    const caseRecord = await createCase(caseData);
    createdCases.push(caseRecord);
  }

  return createdCases;
}

export async function createFolder(caseId: string, caseTitle: string, workspaceId: string) {
  return prisma.folders.create({
    data: {
      name: caseTitle,
      workspace_id: workspaceId,
      module: MODULES_FILES.CASES,
      cases_id: caseId,
    },
  });
}

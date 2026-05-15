import prisma from '../../../../../../config/prisma_client';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import type { ModuleFiles } from '../../../../../../types';

type CreateFolderRepositoryInput = {
  name: string;
  workspace_id: string;
  parent_id: string | null;
  module: ModuleFiles;
  case_id?: string;
};

export async function createFolderWithChecks(input: CreateFolderRepositoryInput) {
  return prisma.$transaction(async (tx) => {
    const name = input.name.trim();
    const parent_id = input.parent_id ?? null;

    let cases_id: string | null = null;

    if (parent_id) {
      const parent = await tx.folders.findUnique({
        where: { id: parent_id },
        select: { id: true, workspace_id: true, archived: true, cases_id: true },
      });

      if (!parent) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.FOLDER_PARENT_NOT_FOUND_ERROR,
          HttpStatusCodes.CONFLICT.code,
        );
      }

      if (parent.workspace_id !== input.workspace_id) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.FOLDER_PARENT_FORBIDDEN_ERROR,
          HttpStatusCodes.FORBIDDEN.code,
        );
      }

      if (parent.archived) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ARCHIVED_ERROR,
          HttpStatusCodes.BAD_REQUEST.code,
        );
      }

      cases_id = parent.cases_id ?? null;

      if (input.case_id && cases_id && input.case_id !== cases_id) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.CASE_FOLDER_MISMATCH_ERROR,
          HttpStatusCodes.CONFLICT.code,
        );
      }
    }

    if (!parent_id && input.case_id) {
      const found_case = await tx.cases.findFirst({
        where: { id: input.case_id, workspace_id: input.workspace_id },
        select: { id: true },
      });

      if (!found_case) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.CASE_NOT_FOUND_ERROR,
          HttpStatusCodes.NOT_FOUND.code,
        );
      }

      cases_id = input.case_id;
    }

    let finalName = name;
    let counter = 1;

    let exists = true;
    while (exists) {
      const folderExists = await tx.folders.findFirst({
        where: {
          workspace_id: input.workspace_id,
          parent_id,
          name: finalName,
          archived: false,
        },
        select: { id: true },
      });

      if (folderExists) {
        finalName = `${name} (${counter})`;
        counter++;
      } else {
        exists = false;
      }
    }

    return tx.folders.create({
      data: {
        name: finalName,
        workspace_id: input.workspace_id,
        parent_id,
        module: toPrismaModuleFile(input.module),
        cases_id,
      },
      select: {
        id: true,
        name: true,
        parent_id: true,
        module: true,
        created_at: true,
        updated_at: true,
        workspace_id: true,
        cases_id: true,
      },
    });
  });
}

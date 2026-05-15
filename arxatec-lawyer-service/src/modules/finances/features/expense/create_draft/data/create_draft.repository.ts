import prisma from '../../../../../../config/prisma_client';
import type { PrismaTransactionClient } from '../../../../../../infrastructure/prisma';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { ModuleFiles } from '../../../../../../types';

export function createDraftExpenseRow(
  tx: PrismaTransactionClient,
  params: { workspace_id: string; created_by_user_id: string },
) {
  return tx.finance_expense.create({
    data: {
      workspace_id: params.workspace_id,
      created_by_user_id: params.created_by_user_id,
      amount: 0,
      is_draft: true,
    },
    select: { id: true },
  });
}

export function createFolderRow(
  tx: PrismaTransactionClient,
  params: { workspace_id: string; name: string; module: ModuleFiles },
) {
  return tx.folders.create({
    data: {
      workspace_id: params.workspace_id,
      name: params.name,
      parent_id: null,
      module: toPrismaModuleFile(params.module),
    },
    select: { id: true },
  });
}

export function persistDraftExpenseWithAttachmentsFolder(params: {
  workspace_id: string;
  created_by_user_id: string;
  module: ModuleFiles;
}) {
  return prisma.$transaction(async (tx) => {
    const expense = await createDraftExpenseRow(tx, {
      workspace_id: params.workspace_id,
      created_by_user_id: params.created_by_user_id,
    });

    const folder = await createFolderRow(tx, {
      workspace_id: params.workspace_id,
      name: `Gasto - ${expense.id}`,
      module: params.module,
    });

    await tx.folders.update({
      where: { id: folder.id },
      data: { expense_id: expense.id },
    });

    return { expense_id: expense.id, folder_id: folder.id };
  });
}
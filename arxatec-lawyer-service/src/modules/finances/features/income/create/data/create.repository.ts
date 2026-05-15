import prisma from '../../../../../../config/prisma_client';
import { FINANCE_STATUS, MODULES_FILES } from '../../../../../../types';
import { CreateRequest } from '../domain/create.payload';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';

export function createIncome(data: CreateRequest, userId: string, workspaceId: string) {
  return prisma.$transaction(async (tx) => {
    const income = await tx.finance_income.create({
      data: {
        created_by_user_id: userId,
        workspace_id: workspaceId,
        amount: data.amount,
        description: data.description,
        category: data.category,
        payment_method: data.payment_method,
        status: data.status || FINANCE_STATUS.PENDING,
        date: data.date ? new Date(data.date) : undefined,
        case_id: data.case_id || null,
      },
    });

    await tx.folders.create({
      data: {
        workspace_id: workspaceId,
        name: `Ingreso - ${income.id}`,
        parent_id: null,
        module: toPrismaModuleFile(MODULES_FILES.FINANCES),
        income_id: income.id,
      },
    });

    return income;
  });
}

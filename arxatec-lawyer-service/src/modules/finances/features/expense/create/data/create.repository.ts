import prisma from '../../../../../../config/prisma_client';
import { CreateRequest } from '../domain/create.payload';
import {
  FINANCE_STATUS,
  FinanceExpenseCategory,
  FinancePaymentMethod,
  FinanceStatus,
  MODULES_FILES,
} from '../../../../../../types';
import {
  toPrismaFinanceExpenseCategory,
  toPrismaFinanceMethodPayment,
  toPrismaFinanceStatus,
} from '../../../../../../infrastructure';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';

export function createExpense(data: CreateRequest, userId: string, workspaceId: string) {
  return prisma.$transaction(async (tx) => {
    const expense = await tx.finance_expense.create({
      data: {
        amount: data.amount,
        description: data.description,
        category: toPrismaFinanceExpenseCategory(data.category as FinanceExpenseCategory),
        payment_method: toPrismaFinanceMethodPayment(data.payment_method as FinancePaymentMethod),
        date: data.date ? new Date(data.date) : undefined,
        status: toPrismaFinanceStatus((data.status as FinanceStatus) || FINANCE_STATUS.PENDING),
        workspace: {
          connect: {
            id: workspaceId,
          },
        },
        created_by: {
          connect: {
            user_id: userId,
          },
        },
        case: data.case_id
          ? {
              connect: {
                id: data.case_id,
              },
            }
          : undefined,
      },
    });

    await tx.folders.create({
      data: {
        workspace_id: workspaceId,
        name: `Gasto - ${expense.id}`,
        parent_id: null,
        module: toPrismaModuleFile(MODULES_FILES.FINANCES),
        expense_id: expense.id,
      },
    });

    return expense;
  });
}

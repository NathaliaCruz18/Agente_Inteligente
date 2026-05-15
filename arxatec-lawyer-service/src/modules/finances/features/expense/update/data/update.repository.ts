import prisma from '../../../../../../config/prisma_client';
import {
  FinanceExpenseCategory,
  FinancePaymentMethod,
  FinanceStatus,
} from '../../../../../../types';

export function findExpenseById(id: string, workspaceId: string) {
  return prisma.finance_expense.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
  });
}

export function updateExpense(
  id: string,
  data: {
    amount?: number;
    description?: string;
    category?: FinanceExpenseCategory;
    payment_method?: FinancePaymentMethod;
    status: FinanceStatus;
    date?: Date;
    case_id?: string;
  },
) {
  return prisma.finance_expense.update({
    where: { id },
    data: {
      amount: data.amount,
      description: data.description,
      category: data.category,
      payment_method: data.payment_method,
      status: data.status,
      date: data.date,
      case_id: data.case_id,
      is_draft: false,
    },
  });
}

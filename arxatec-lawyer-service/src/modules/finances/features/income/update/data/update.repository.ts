import prisma from '../../../../../../config/prisma_client';
import {
  FinanceIncomeCategory,
  FinancePaymentMethod,
  FinanceStatus,
} from '../../../../../../types';

export function findIncomeById(id: string, workspaceId: string) {
  return prisma.finance_income.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
  });
}

export function updateIncome(
  id: string,
  data: {
    amount?: number;
    description?: string;
    category?: FinanceIncomeCategory;
    payment_method?: FinancePaymentMethod;
    status?: FinanceStatus;
    date?: Date;
    case_id?: string;
  },
) {
  return prisma.finance_income.update({
    where: { id },
    data: {
      amount: data.amount,
      description: data.description,
      category: data.category,
      payment_method: data.payment_method,
      status: data.status,
      date: data.date,
      case_id: data.case_id !== undefined ? data.case_id || null : undefined,
      is_draft: false,
    },
  });
}

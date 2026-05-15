import prisma from '../../../../../../config/prisma_client';
import { FinancePaymentMethod, FinanceStatus, FinanceType } from '../../../../../../types';
import { decimal } from '../../../../../../infrastructure';

export interface FinanceFilters {
  caseId?: string;
  type?: FinanceType;
  search?: string;
  category?: string;
  status?: FinanceStatus;
  paymentMethod?: FinancePaymentMethod;
  date?: Date;
  dateFrom?: Date;
  dateTo?: Date;
}

type WhereClause = Record<string, unknown>;

function buildWhereClause(workspaceId: string, filters: FinanceFilters): WhereClause {
  const baseWhere: WhereClause = { workspace_id: workspaceId, is_draft: false };

  if (filters.caseId) {
    baseWhere.case_id = filters.caseId;
  }

  if (filters.status) {
    baseWhere.status = filters.status;
  }

  if (filters.paymentMethod) {
    baseWhere.payment_method = filters.paymentMethod;
  }

  if (filters.search) {
    baseWhere.description = {
      contains: filters.search,
      mode: 'insensitive',
    };
  }

  // Date filters
  if (filters.date) {
    const startOfDay = new Date(filters.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(filters.date);
    endOfDay.setHours(23, 59, 59, 999);

    baseWhere.date = {
      gte: startOfDay,
      lte: endOfDay,
    };
  } else if (filters.dateFrom || filters.dateTo) {
    baseWhere.date = {};
    if (filters.dateFrom) {
      (baseWhere.date as Record<string, Date>).gte = filters.dateFrom;
    }
    if (filters.dateTo) {
      const endOfDay = new Date(filters.dateTo);
      endOfDay.setHours(23, 59, 59, 999);
      (baseWhere.date as Record<string, Date>).lte = endOfDay;
    }
  }

  return baseWhere;
}

export async function getFinanceStats(workspaceId: string, filters: FinanceFilters) {
  const shouldFetchExpenses = !filters.type || filters.type === 'expense';
  const shouldFetchIncomes = !filters.type || filters.type === 'income';

  const baseWhere = buildWhereClause(workspaceId, filters);

  const expenseWhere = { ...baseWhere };
  const incomeWhere = { ...baseWhere };

  // Apply category filter
  if (filters.category) {
    expenseWhere.category = filters.category;
    incomeWhere.category = filters.category;
  }

  const queries: Array<Promise<{ _sum: { amount: decimal | null } }>> = [];

  if (shouldFetchExpenses) {
    queries.push(
      prisma.finance_expense.aggregate({
        where: expenseWhere,
        _sum: {
          amount: true,
        },
      }),
    );
  }

  if (shouldFetchIncomes) {
    queries.push(
      prisma.finance_income.aggregate({
        where: incomeWhere,
        _sum: {
          amount: true,
        },
      }),
    );
  }

  const results = await Promise.all(queries);

  let totalExpenses = 0;
  let totalIncome = 0;

  if (shouldFetchExpenses && shouldFetchIncomes) {
    totalExpenses = Number(results[0]._sum.amount || 0);
    totalIncome = Number(results[1]._sum.amount || 0);
  } else if (shouldFetchExpenses) {
    totalExpenses = Number(results[0]._sum.amount || 0);
  } else if (shouldFetchIncomes) {
    totalIncome = Number(results[0]._sum.amount || 0);
  }

  return {
    totalExpenses,
    totalIncome,
    balance: totalIncome - totalExpenses,
  };
}

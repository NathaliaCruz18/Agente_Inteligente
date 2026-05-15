import prisma from '../../../../../../config/prisma_client';
import {
  FinanceExpenseCategory,
  FinanceIncomeCategory,
  FinancePaymentMethod,
  FinanceStatus,
  FinanceType,
} from '../../../../../../types';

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

interface DateFilter {
  gte?: Date;
  lte?: Date;
}

interface StringFilter {
  contains: string;
  mode: 'insensitive';
}

interface FinanceWhereCondition {
  workspace_id: string;
  is_draft?: boolean;
  case_id?: string;
  status?: FinanceStatus;
  payment_method?: FinancePaymentMethod;
  description?: StringFilter;
  date?: DateFilter;
}

interface ExpenseWhereCondition extends FinanceWhereCondition {
  category?: FinanceExpenseCategory;
}

interface IncomeWhereCondition extends FinanceWhereCondition {
  category?: FinanceIncomeCategory;
}

interface FinanceRecord {
  id: string;
  amount: number | unknown;
  description: string | null;
  category: string;
  status: string;
  payment_method: string | null;
  date: Date;
  case_id: string | null;
  created_at: Date;
  case?: { title: string } | null;
}

export async function getFinanceSummary(
  skip: number,
  take: number | undefined,
  workspaceId: string,
  filters: FinanceFilters,
) {
  const baseWhere: FinanceWhereCondition = { workspace_id: workspaceId, is_draft: false };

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

  // Filtros de fecha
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
      baseWhere.date.gte = filters.dateFrom;
    }
    if (filters.dateTo) {
      const endOfDay = new Date(filters.dateTo);
      endOfDay.setHours(23, 59, 59, 999);
      baseWhere.date.lte = endOfDay;
    }
  }

  // Determinar qué queries ejecutar según el tipo
  const shouldFetchExpenses = !filters.type || filters.type === 'expense';
  const shouldFetchIncomes = !filters.type || filters.type === 'income';

  const expenseWhere: ExpenseWhereCondition = { ...baseWhere };
  const incomeWhere: IncomeWhereCondition = { ...baseWhere };

  // Aplicar filtro de categoría según el tipo
  if (filters.category) {
    expenseWhere.category = filters.category as FinanceExpenseCategory;
    incomeWhere.category = filters.category as FinanceIncomeCategory;
  }

  const queries: Promise<FinanceRecord[]>[] = [];

  if (shouldFetchExpenses) {
    queries.push(
      prisma.finance_expense.findMany({
        where: expenseWhere,
        orderBy: { date: 'desc' },
        include: {
          case: {
            select: {
              title: true,
            },
          },
        },
      }),
    );
  }

  if (shouldFetchIncomes) {
    queries.push(
      prisma.finance_income.findMany({
        where: incomeWhere,
        orderBy: { date: 'desc' },
        include: {
          case: {
            select: {
              title: true,
            },
          },
        },
      }),
    );
  }

  const results = await Promise.all(queries);

  let expenses: FinanceRecord[] = [];
  let incomes: FinanceRecord[] = [];

  if (shouldFetchExpenses && shouldFetchIncomes) {
    expenses = results[0];
    incomes = results[1];
  } else if (shouldFetchExpenses) {
    expenses = results[0];
  } else if (shouldFetchIncomes) {
    incomes = results[0];
  }

  // Combinar y ordenar por fecha
  const combined = [
    ...expenses.map((e) => ({
      ...e,
      type: 'expense' as const,
      case_name: e.case?.title || null,
    })),
    ...incomes.map((i) => ({
      ...i,
      type: 'income' as const,
      case_name: i.case?.title || null,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  // Aplicar paginación
  const total = combined.length;
  const paginatedItems = take ? combined.slice(skip, skip + take) : combined.slice(skip);

  return { items: paginatedItems, total };
}

export async function countFinanceSummary(workspaceId: string, filters: FinanceFilters) {
  const baseWhere: FinanceWhereCondition = { workspace_id: workspaceId, is_draft: false };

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

  // Filtros de fecha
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
      baseWhere.date.gte = filters.dateFrom;
    }
    if (filters.dateTo) {
      const endOfDay = new Date(filters.dateTo);
      endOfDay.setHours(23, 59, 59, 999);
      baseWhere.date.lte = endOfDay;
    }
  }

  const shouldFetchExpenses = !filters.type || filters.type === 'expense';
  const shouldFetchIncomes = !filters.type || filters.type === 'income';

  const expenseWhere: ExpenseWhereCondition = { ...baseWhere };
  const incomeWhere: IncomeWhereCondition = { ...baseWhere };

  if (filters.category) {
    expenseWhere.category = filters.category as FinanceExpenseCategory;
    incomeWhere.category = filters.category as FinanceIncomeCategory;
  }

  const counts: Promise<number>[] = [];

  if (shouldFetchExpenses) {
    counts.push(prisma.finance_expense.count({ where: expenseWhere }));
  }

  if (shouldFetchIncomes) {
    counts.push(prisma.finance_income.count({ where: incomeWhere }));
  }

  const results = await Promise.all(counts);
  return results.reduce((sum, count) => sum + count, 0);
}

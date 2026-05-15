import prisma from '../../../config/prisma_client';
import {
  FinanceExpenseCategory,
  FinanceIncomeCategory,
  FinanceStatus,
  FinancePaymentMethod,
  MODULES_FILES,
} from '../../../types';
import {
  toPrismaFinanceExpenseCategory,
  toPrismaFinanceIncomeCategory,
  toPrismaFinanceStatus,
  toPrismaFinanceMethodPayment,
} from '../../../infrastructure/mappers/finance';
import { toPrismaModuleFile } from '../../../infrastructure/mappers/documents';

interface CreateFinanceIncomeData {
  created_by_user_id: string;
  workspace_id: string;
  case_id?: string;
  amount: number;
  description?: string;
  category: FinanceIncomeCategory;
  status: FinanceStatus;
  payment_method?: FinancePaymentMethod;
  date: Date;
}

interface CreateFinanceExpenseData {
  created_by_user_id: string;
  workspace_id: string;
  case_id?: string;
  amount: number;
  description?: string;
  category: FinanceExpenseCategory;
  status: FinanceStatus;
  payment_method?: FinancePaymentMethod;
  date: Date;
}

export async function createFinanceIncome(data: CreateFinanceIncomeData) {
  return prisma.$transaction(async (tx) => {
    const income = await tx.finance_income.create({
      data: {
        created_by_user_id: data.created_by_user_id,
        workspace_id: data.workspace_id,
        case_id: data.case_id,
        amount: data.amount,
        description: data.description,
        category: toPrismaFinanceIncomeCategory(data.category),
        status: toPrismaFinanceStatus(data.status),
        payment_method: data.payment_method
          ? toPrismaFinanceMethodPayment(data.payment_method)
          : undefined,
        date: data.date,
      },
    });

    await tx.folders.create({
      data: {
        workspace_id: data.workspace_id,
        name: `Ingreso - ${income.id}`,
        parent_id: null,
        module: toPrismaModuleFile(MODULES_FILES.FINANCES),
        income_id: income.id,
      },
    });

    return income;
  });
}

export async function createFinanceExpense(data: CreateFinanceExpenseData) {
  return prisma.$transaction(async (tx) => {
    const expense = await tx.finance_expense.create({
      data: {
        created_by_user_id: data.created_by_user_id,
        workspace_id: data.workspace_id,
        case_id: data.case_id,
        amount: data.amount,
        description: data.description,
        category: toPrismaFinanceExpenseCategory(data.category),
        status: toPrismaFinanceStatus(data.status),
        payment_method: data.payment_method
          ? toPrismaFinanceMethodPayment(data.payment_method)
          : undefined,
        date: data.date,
      },
    });

    await tx.folders.create({
      data: {
        workspace_id: data.workspace_id,
        name: `Gasto - ${expense.id}`,
        parent_id: null,
        module: toPrismaModuleFile(MODULES_FILES.FINANCES),
        expense_id: expense.id,
      },
    });

    return expense;
  });
}

export async function createMultipleFinanceIncomes(incomesData: CreateFinanceIncomeData[]) {
  const createdIncomes = [];

  for (const incomeData of incomesData) {
    try {
      const income = await createFinanceIncome(incomeData);
      createdIncomes.push(income);
    } catch {
      // Error creating income - continue with next income
    }
  }

  return createdIncomes;
}

export async function createMultipleFinanceExpenses(expensesData: CreateFinanceExpenseData[]) {
  const createdExpenses = [];

  for (const expenseData of expensesData) {
    try {
      const expense = await createFinanceExpense(expenseData);
      createdExpenses.push(expense);
    } catch {
      // Error creating expense - continue with next expense
    }
  }

  return createdExpenses;
}

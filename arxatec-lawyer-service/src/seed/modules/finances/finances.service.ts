import { createMultipleFinanceIncomes, createMultipleFinanceExpenses } from './finances.repository';
import { FINANCE_INCOMES, FINANCE_EXPENSES } from './finances.constants';

export async function seedFinanceIncomes(lawyerId: string, workspaceId: string, caseId?: string) {
  const incomesWithLawyer = FINANCE_INCOMES.map((income) => ({
    ...income,
    created_by_user_id: lawyerId,
    workspace_id: workspaceId,
    case_id: caseId,
  }));

  return createMultipleFinanceIncomes(incomesWithLawyer);
}

export async function seedFinanceExpenses(lawyerId: string, workspaceId: string, caseId?: string) {
  const expensesWithLawyer = FINANCE_EXPENSES.map((expense) => ({
    ...expense,
    created_by_user_id: lawyerId,
    workspace_id: workspaceId,
    case_id: caseId,
  }));

  return createMultipleFinanceExpenses(expensesWithLawyer);
}

export async function seedAllFinances(lawyerId: string, workspaceId: string, caseId?: string) {
  const incomes = await seedFinanceIncomes(lawyerId, workspaceId, caseId);
  const expenses = await seedFinanceExpenses(lawyerId, workspaceId, caseId);

  return {
    incomes,
    expenses,
  };
}

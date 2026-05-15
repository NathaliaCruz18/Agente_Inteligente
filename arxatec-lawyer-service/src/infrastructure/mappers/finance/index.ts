import {
  finance_expense_category,
  finance_income_category,
  finance_status,
  payment_method,
  Prisma,
} from '../../../generated/client';
import {
  FinanceExpenseCategory,
  FinanceIncomeCategory,
  FinancePaymentMethod,
  FinanceStatus,
} from '../../../types';

export const toPrismaFinanceExpenseCategory = (
  category: FinanceExpenseCategory,
): finance_expense_category => category as finance_expense_category;
export const fromPrismaFinanceExpenseCategory = (
  category: finance_expense_category,
): FinanceExpenseCategory => category as FinanceExpenseCategory;

export const toPrismaFinanceIncomeCategory = (
  category: FinanceIncomeCategory,
): finance_income_category => category as finance_income_category;
export const fromPrismaFinanceIncomeCategory = (
  category: finance_income_category,
): FinanceIncomeCategory => category as FinanceIncomeCategory;

export const toPrismaFinanceMethodPayment = (method: FinancePaymentMethod): payment_method =>
  method as payment_method;
export const fromPrismaFinanceMethodPayment = (method: payment_method): FinancePaymentMethod =>
  method as FinancePaymentMethod;

export const toPrismaFinanceStatus = (status: FinanceStatus): finance_status =>
  status as finance_status;
export const fromPrismaFinanceStatus = (status: finance_status): FinanceStatus =>
  status as FinanceStatus;

export type decimal = Prisma.Decimal;

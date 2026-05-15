export const FINANCE_EXPENSE_CATEGORY = {
  COURT_FEES: 'court_fees',
  TRAVEL: 'travel',
  ADMINISTRATIVE: 'administrative',
  SERVICES: 'services',
  OFFICE: 'office',
  MISC: 'misc',
} as const;

export const FINANCE_INCOME_CATEGORY = {
  LEGAL_FEES: 'legal_fees',
  CONSULTATION: 'consultation',
  RETAINER: 'retainer',
  SUCCESS_FEE: 'success_fee',
  REIMBURSEMENT: 'reimbursement',
  OTHER: 'other',
} as const;

export const FINANCE_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CANCELLED: 'cancelled',
  OVERDUE: 'overdue',
} as const;

export const FINANCE_PAYMENT_METHOD = {
  BANK_TRANSFER: 'bank_transfer',
  CASH: 'cash',
  CREDIT_CARD: 'credit_card',
  CHECK: 'check',
  OTHER: 'other',
} as const;

export type FinanceExpenseCategory =
  (typeof FINANCE_EXPENSE_CATEGORY)[keyof typeof FINANCE_EXPENSE_CATEGORY];
export type FinanceIncomeCategory =
  (typeof FINANCE_INCOME_CATEGORY)[keyof typeof FINANCE_INCOME_CATEGORY];
export type FinanceStatus = (typeof FINANCE_STATUS)[keyof typeof FINANCE_STATUS];
export type FinancePaymentMethod =
  (typeof FINANCE_PAYMENT_METHOD)[keyof typeof FINANCE_PAYMENT_METHOD];

export const FINANCE_TYPE = {
  EXPENSE: 'expense',
  INCOME: 'income',
} as const;

export type FinanceType = (typeof FINANCE_TYPE)[keyof typeof FINANCE_TYPE];

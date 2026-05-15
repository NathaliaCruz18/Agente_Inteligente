import {
  Scale,
  Car,
  FileText,
  Briefcase,
  Building2,
  MoreHorizontal,
  MessageSquare,
  Wallet,
  Trophy,
  ArrowDownUp,
  CircleDot,
  Banknote,
  HandCoins,
  CreditCard,
  FileCheck,
  HelpCircle,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export const FinanceExpenseCategory = {
  COURT_FEES: "court_fees",
  TRAVEL: "travel",
  ADMINISTRATIVE: "administrative",
  SERVICES: "services",
  OFFICE: "office",
  MISC: "misc",
};

export const FinanceExpenseCategoryLabel = {
  [FinanceExpenseCategory.COURT_FEES]: "Gastos judiciales",
  [FinanceExpenseCategory.TRAVEL]: "Desplazamientos",
  [FinanceExpenseCategory.ADMINISTRATIVE]: "Gastos administrativos",
  [FinanceExpenseCategory.SERVICES]: "Servicios contratados",
  [FinanceExpenseCategory.OFFICE]: "Gastos de oficina",
  [FinanceExpenseCategory.MISC]: "Varios",
};
export const FinanceExpenseCategoryIcon = {
  [FinanceExpenseCategory.COURT_FEES]: Scale,
  [FinanceExpenseCategory.TRAVEL]: Car,
  [FinanceExpenseCategory.ADMINISTRATIVE]: FileText,
  [FinanceExpenseCategory.SERVICES]: Briefcase,
  [FinanceExpenseCategory.OFFICE]: Building2,
  [FinanceExpenseCategory.MISC]: MoreHorizontal,
};

export type FinanceExpenseCategoryType =
  (typeof FinanceExpenseCategory)[keyof typeof FinanceExpenseCategory];

export const FinanceIncomeCategory = {
  LEGAL_FEES: "legal_fees",
  CONSULTATION: "consultation",
  RETAINER: "retainer",
  SUCCESS_FEE: "success_fee",
  REIMBURSEMENT: "reimbursement",
  OTHER: "other",
};

export const FinanceIncomeCategoryIcon = {
  [FinanceIncomeCategory.LEGAL_FEES]: Briefcase,
  [FinanceIncomeCategory.CONSULTATION]: MessageSquare,
  [FinanceIncomeCategory.RETAINER]: Wallet,
  [FinanceIncomeCategory.SUCCESS_FEE]: Trophy,
  [FinanceIncomeCategory.REIMBURSEMENT]: ArrowDownUp,
  [FinanceIncomeCategory.OTHER]: CircleDot,
};

export const FinanceIncomeCategoryLabel = {
  [FinanceIncomeCategory.LEGAL_FEES]: "Honorarios legales",
  [FinanceIncomeCategory.CONSULTATION]: "Consultas",
  [FinanceIncomeCategory.RETAINER]: "Anticipos",
  [FinanceIncomeCategory.SUCCESS_FEE]: "Éxito en el caso",
  [FinanceIncomeCategory.REIMBURSEMENT]: "Reembolsos",
  [FinanceIncomeCategory.OTHER]: "Otros",
};

export type FinanceIncomeCategoryType =
  (typeof FinanceIncomeCategory)[keyof typeof FinanceIncomeCategory];

export const FinancePaymentMethod = {
  BANK_TRANSFER: "bank_transfer",
  CASH: "cash",
  CREDIT_CARD: "credit_card",
  CHECK: "check",
  OTHER: "other",
};

export const FinancePaymentMethodLabel = {
  [FinancePaymentMethod.BANK_TRANSFER]: "Transferencia bancaria",
  [FinancePaymentMethod.CASH]: "Efectivo",
  [FinancePaymentMethod.CREDIT_CARD]: "Tarjeta de crédito",
  [FinancePaymentMethod.CHECK]: "Cheque",
  [FinancePaymentMethod.OTHER]: "Otros",
};

export const FinancePaymentMethodIcon = {
  [FinancePaymentMethod.BANK_TRANSFER]: Banknote,
  [FinancePaymentMethod.CASH]: HandCoins,
  [FinancePaymentMethod.CREDIT_CARD]: CreditCard,
  [FinancePaymentMethod.CHECK]: FileCheck,
  [FinancePaymentMethod.OTHER]: HelpCircle,
};

export type FinancePaymentMethodType =
  (typeof FinancePaymentMethod)[keyof typeof FinancePaymentMethod];

export const FinanceStatus = {
  PENDING: "pending",
  PAID: "paid",
  CANCELLED: "cancelled",
  OVERDUE: "overdue",
};

export const FinanceStatusLabel = {
  [FinanceStatus.PENDING]: "Pendiente",
  [FinanceStatus.PAID]: "Pagado",
  [FinanceStatus.CANCELLED]: "Cancelado",
  [FinanceStatus.OVERDUE]: "Vencido",
};

export const FinanceStatusIcon = {
  [FinanceStatus.PENDING]: Clock,
  [FinanceStatus.PAID]: CheckCircle,
  [FinanceStatus.CANCELLED]: XCircle,
  [FinanceStatus.OVERDUE]: AlertCircle,
};

export type FinanceStatusType =
  (typeof FinanceStatus)[keyof typeof FinanceStatus];

export const FinanceType = {
  INCOME: "income",
  EXPENSE: "expense",
};

export const FinanceTypeLabel = {
  [FinanceType.INCOME]: "Ingreso",
  [FinanceType.EXPENSE]: "Gasto",
};

export const FinanceTypeIcon = {
  [FinanceType.INCOME]: ArrowUp,
  [FinanceType.EXPENSE]: ArrowDown,
};

export const FinanceTypeColors = {
  [FinanceType.INCOME]: {
    background: "bg-finance-type-income-background",
    foreground: "text-finance-type-income-foreground",
  },
  [FinanceType.EXPENSE]: {
    background: "bg-finance-type-expense-background",
    foreground: "text-finance-type-expense-foreground",
  },
};

export type FinanceType = (typeof FinanceType)[keyof typeof FinanceType];

export interface FinanceLinkedFile {
  id: string;
  name: string;
  mime_type: string | null;
  size: number | null;
  created_at: string;
  updated_at: string;
}

export interface FinanceExpense {
  id: string;
  case_id: string | undefined;
  amount: string;
  description: string | undefined;
  date: string;
  category: FinanceExpenseCategoryType;
  status: FinanceStatusType;
  payment_method: FinancePaymentMethodType;
  created_at: string;
  updated_at: string;
  lawyer_id: string;
  folder_id?: string | null;
  files?: FinanceLinkedFile[];
}

export interface FinanceIncome {
  id: string;
  case_id: string | undefined;
  amount: string;
  description: string | undefined;
  date: string;
  category: FinanceIncomeCategoryType;
  status: FinanceStatusType;
  payment_method: FinancePaymentMethodType;
  created_at: string;
  updated_at: string;
  lawyer_id: string;
  folder_id?: string | null;
  files?: FinanceLinkedFile[];
}

export interface FinanceStats {
  total_income: number;
  total_expenses: number;
  balance: number;
}

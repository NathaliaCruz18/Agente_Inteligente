import type { FinanceType, Pagination } from "@/types";
import type {
  createExpenseSchema,
  createIncomeSchema,
  updateExpenseSchema,
  updateIncomeSchema,
} from "../schemas";
import type z from "zod";

export interface FinanceItem {
  id: string;
  type: FinanceType;
  amount: number;
  description: string;
  category: string;
  status: string;
  payment_method: string;
  date: string;
  case_id: string | null;
  case_name: string | null;
  created_at: string;
}

export interface GetFinanceSummaryResponse {
  items: FinanceItem[];
  pagination: Pagination;
}

export type CreateIncomeRequest = z.input<typeof createIncomeSchema>;
export type CreateExpenseRequest = z.input<typeof createExpenseSchema>;

export type UpdateIncomeRequest = z.input<typeof updateIncomeSchema>;
export type UpdateExpenseRequest = z.input<typeof updateExpenseSchema>;

export interface FinanceFilters {
  search?: string;
  type?: FinanceType;
  category?: string;
  paymentMethod?: string;
  status?: string;
  dateRange: {
    startDate?: Date;
    dueDate?: Date;
  };
}

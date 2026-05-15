import { z } from 'zod';
import {
  PaginationMeta,
  FinanceType,
  FinanceStatus,
  FinancePaymentMethod,
} from '../../../../../../types';
import { GetListSchema } from './get_list.schema';

export type GetListRequest = z.infer<typeof GetListSchema>;

export interface FinanceSummaryItem {
  id: string;
  type: FinanceType;
  amount: number;
  description: string | null;
  category: string;
  status: FinanceStatus;
  payment_method: FinancePaymentMethod | null;
  date: Date;
  case_id: string | null;
  case_name: string | null;
  created_at: Date;
}

export interface GetListResponse {
  items: FinanceSummaryItem[];
  pagination: PaginationMeta;
}

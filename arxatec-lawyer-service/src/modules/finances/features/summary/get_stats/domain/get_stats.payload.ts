import type { z } from 'zod';
import type { GetStatsSchema } from './get_stats.schema';

export type GetStatsRequest = z.infer<typeof GetStatsSchema>;

export interface GetStatsResponse {
  total_expenses: number;
  total_income: number;
  balance: number;
}

import { getFinanceStats, type FinanceFilters } from '../data/get_stats.repository';
import type { GetStatsRequest, GetStatsResponse } from '../domain/get_stats.payload';

export async function getStatsService(
  query: GetStatsRequest,
  workspaceId: string,
): Promise<GetStatsResponse> {
  // Build filters
  const filters: FinanceFilters = {
    caseId: query.case_id,
    type: query.type,
    search: query.search,
    category: query.category,
    status: query.status,
    paymentMethod: query.payment_method,
  };

  // Parse dates if present
  if (query.date) {
    filters.date = new Date(query.date);
  }
  if (query.date_from) {
    filters.dateFrom = new Date(query.date_from);
  }
  if (query.date_to) {
    filters.dateTo = new Date(query.date_to);
  }

  const { totalExpenses, totalIncome, balance } = await getFinanceStats(workspaceId, filters);

  return {
    total_expenses: totalExpenses,
    total_income: totalIncome,
    balance,
  };
}

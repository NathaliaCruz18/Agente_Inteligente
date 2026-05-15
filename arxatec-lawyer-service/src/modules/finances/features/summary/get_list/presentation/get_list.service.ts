import { Pagination } from '../../../../../../utils';
import { FinancePaymentMethod, FinanceStatus, FinanceType } from '../../../../../../types';
import {
  getFinanceSummary,
  countFinanceSummary,
  type FinanceFilters,
} from '../data/get_list.repository';
import type {
  GetListRequest,
  GetListResponse,
  FinanceSummaryItem,
} from '../domain/get_list.payload';

export async function getListService(
  query: GetListRequest,
  workspaceId: string,
): Promise<GetListResponse> {
  const { page, limit, skip } = Pagination.getPaginationParams(query);

  let take: number | undefined = limit;
  if (query.all === 'true') take = undefined;

  const filters: FinanceFilters = {
    caseId: query.case_id,
    type: query.type,
    search: query.search,
    category: query.category,
    status: query.status,
    paymentMethod: query.payment_method,
  };

  if (query.date) {
    filters.date = new Date(query.date);
  }
  if (query.date_from) {
    filters.dateFrom = new Date(query.date_from);
  }
  if (query.date_to) {
    filters.dateTo = new Date(query.date_to);
  }

  const [total, { items }] = await Promise.all([
    countFinanceSummary(workspaceId, filters),
    getFinanceSummary(skip, take, workspaceId, filters),
  ]);

  const summaryItems: FinanceSummaryItem[] = items.map((item) => ({
    id: item.id,
    type: item.type as FinanceType,
    amount: Number(item.amount),
    description: item.description,
    category: item.category,
    status: item.status as FinanceStatus,
    payment_method: item.payment_method as FinancePaymentMethod | null,
    date: item.date,
    case_id: item.case_id,
    case_name: item.case_name,
    created_at: item.created_at,
  }));

  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  return { items: summaryItems, pagination };
}

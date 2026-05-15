import { PaginationMeta, PaginationParams } from '../../types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function toInt(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) {
    return parseInt(v, 10);
  }
  return undefined;
}

function getPaginationParams(query: { page?: unknown; limit?: unknown }): PaginationParams {
  const pageParsed = toInt(query.page);
  const limitParsed = toInt(query.limit);

  const page = Math.max(pageParsed ?? DEFAULT_PAGE, 1);
  const rawLimit = limitParsed ?? DEFAULT_LIMIT;
  const limit = rawLimit > 0 ? Math.min(rawLimit, MAX_LIMIT) : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

function buildPaginationMeta(total: number, page: number, limit: number): PaginationMeta {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return {
    total: total,
    total_pages: totalPages,
    page: page,
    limit: limit,
    has_next_page: page < totalPages,
    has_prev_page: page > 1,
  };
}

export const Pagination = { getPaginationParams, buildPaginationMeta };

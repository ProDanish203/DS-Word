import type { PaginationInfo } from "../types/index.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function normalizePagination(
  page?: number,
  limit?: number,
): { page: number; limit: number; skip: number; take: number } {
  const normalizedPage = Math.max(DEFAULT_PAGE, page ?? DEFAULT_PAGE);
  const normalizedLimit = Math.min(
    MAX_LIMIT,
    Math.max(1, limit ?? DEFAULT_LIMIT),
  );
  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit,
    take: normalizedLimit,
  };
}

export function buildPagination(
  totalCount: number,
  page: number,
  limit: number,
): PaginationInfo {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return {
    totalCount,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

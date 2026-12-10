export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export type PaginationParams = {
  page: number;
  limit: number;
  skip: number;
};

export type PaginationMetadata = Omit<PaginationParams, "skip"> & {
  total: number;
  totalPages: number;
};

type PaginationQuery = {
  page?: unknown;
  limit?: unknown;
};

function parsePositiveInteger(value: unknown, fallback: number) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parsePagination(query: PaginationQuery): PaginationParams | null {
  const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
  const limit = parsePositiveInteger(query.limit, DEFAULT_PAGE_SIZE);

  if (
    page === null ||
    limit === null ||
    limit > MAX_PAGE_SIZE ||
    page - 1 > Math.floor(Number.MAX_SAFE_INTEGER / limit)
  ) {
    return null;
  }

  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMetadata(
  pagination: PaginationParams,
  total: number,
): PaginationMetadata {
  return {
    page: pagination.page,
    limit: pagination.limit,
    total,
    totalPages: Math.ceil(total / pagination.limit),
  };
}

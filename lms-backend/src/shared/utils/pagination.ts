import { Order } from 'sequelize';

interface PaginationInput {
  limit?: string | number;
  skip?: string | number;
  page?: string | number;
  sortBy?: string;
  order?: string;
}

export function buildPagination(input: PaginationInput) {
  const limit = Math.min(parseInt(String(input.limit ?? 12), 10), 100);
  let offset = parseInt(String(input.skip ?? 0), 10);

  // Support page-based pagination: ?page=2&limit=12
  if (input.page) {
    const page = Math.max(parseInt(String(input.page), 10), 1);
    offset = (page - 1) * limit;
  }

  const order: Order = [[input.sortBy || 'id', (input.order || 'asc').toUpperCase()]];
  return { limit, offset, order };
}

export function formatPaginatedResponse<T>(
  resourceKey: string,
  rows: T[],
  count: number,
  skip: number | string,
  limit: number | string
) {
  const total = count;
  const parsedLimit = parseInt(String(limit), 10);
  const parsedSkip = parseInt(String(skip), 10);
  const totalPages = Math.ceil(total / parsedLimit);
  const currentPage = Math.floor(parsedSkip / parsedLimit) + 1;

  return {
    [resourceKey]: rows,
    total,
    skip: parsedSkip,
    limit: parsedLimit,
    totalPages,
    currentPage,
    hasMore: currentPage < totalPages,
  };
}

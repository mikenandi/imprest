interface PaginationInput {
  total: number;
  perPage?: number;
  page?: number;
}

export function getPaginationParamsUtil({
  total,
  perPage = 10,
  page = 1,
}: PaginationInput) {
  const lastPage = total > 0 ? Math.ceil(total / perPage) : 0;
  const currentPage = total > 0 ? Math.min(Math.max(1, page), lastPage) : 1;

  const skip = (currentPage - 1) * perPage;
  const take = Number(perPage);

  const prev = currentPage > 1 ? currentPage - 1 : null;
  const next = currentPage < lastPage ? currentPage + 1 : null;

  return {
    meta: {
      total,
      lastPage,
      currentPage,
      perPage,
      prevPage: prev,
      nextPage: next,
    },
    skip: total > 0 ? skip : 0,
    take,
  };
}

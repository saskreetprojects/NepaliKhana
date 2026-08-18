"use client";

import type { PaginationMeta } from "@/lib/admin/pagination";

type AdminPaginationProps = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
};

export function AdminPagination({ pagination, onPageChange }: AdminPaginationProps) {
  const { page, totalPages, total, limit } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="np-admin__pagination">
      <p className="np-admin__pagination-info">
        Showing {start}–{end} of {total}
      </p>
      <div className="np-admin__pagination-btns">
        <button
          type="button"
          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

import { ChevronLeft, ChevronRight } from "lucide-react";

import type {
  Pagination as PaginationData,
} from "../../types/api.types";

interface PaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  isLoading?: boolean;
}

export default function Pagination({
  pagination,
  onPageChange,
  onLimitChange,
  isLoading = false,
}: PaginationProps) {
  const {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-4 border-t
      border-slate-200 px-6 py-4 sm:flex-row
      sm:items-center sm:justify-between">

      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor="page-size"
          className="text-sm text-slate-500"
        >
          Rows per page:
        </label>

        <select
          id="page-size"
          value={limit}
          disabled={isLoading}
          onChange={(event) =>
            onLimitChange(Number(event.target.value))
          }
          className="rounded-lg border border-slate-300
            bg-white px-3 py-2 text-sm"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>

        <span className="text-sm text-slate-500">
          {start}–{end} of {total}
        </span>
      </div>

      <div className="flex items-center gap-3">

        <button
          type="button"
          aria-label="Previous page"
          disabled={!hasPreviousPage || isLoading}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-200
            p-2 text-slate-600 hover:bg-slate-50
            disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-sm font-medium text-slate-600">
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={!hasNextPage || isLoading}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-200
            p-2 text-slate-600 hover:bg-slate-50
            disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>

      </div>
    </div>
  );
}
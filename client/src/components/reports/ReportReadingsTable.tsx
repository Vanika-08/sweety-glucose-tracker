import { useState } from "react";
import type { Pagination as PaginationData } from "../../types/api.types";
import Pagination from "../ui/Pagination";

import type {
  ReportReading,
} from "../../types/report.types";

import { formatDate } from "../../utils/date";
import { SLOT_LABELS } from "../../utils/glucose";

import EmptyState from "../ui/EmptyState";

interface ReportReadingsTableProps {
  readings: ReportReading[];
}

export default function ReportReadingsTable({
  readings,
}: ReportReadingsTableProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const total = readings.length;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.min(page, Math.max(totalPages, 1));

  const paginatedReadings = readings.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  const pagination: PaginationData = {
    page: currentPage,
    limit,
    total,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };

  return (
    <section className="overflow-hidden rounded-xl
      border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center justify-between
        border-b border-slate-100 p-6">

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Report Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Individual readings for the selected period.
          </p>
        </div>

        <span className="rounded-full bg-brand-50
          px-3 py-1.5 text-xs font-medium text-brand-700">
          {readings.length} readings
        </span>
      </div>

      {readings.length === 0 ? (
        <EmptyState
          title="No readings available"
          description="No glucose measurements were recorded during this period."
        />
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full min-w-125 text-left text-sm">

            <thead className="border-b border-slate-200
              bg-slate-50 text-slate-500">

              <tr>
                <th
                  scope="col"
                  className="px-6 py-4 font-semibold"
                >
                  Date
                </th>

                <th
                  scope="col"
                  className="px-6 py-4 font-semibold"
                >
                  Meal Slot
                </th>

                <th
                  scope="col"
                  className="px-6 py-4 font-semibold"
                >
                  Glucose Value
                </th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {paginatedReadings.map((reading) => (
                <tr
                  key={reading.id}
                  className="hover:bg-slate-50"
                >
                  <td className="whitespace-nowrap
                    px-6 py-4 font-medium text-slate-700">

                    {formatDate(reading.date)}
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex rounded-full
                      bg-brand-50 px-3 py-1.5 text-xs
                      font-medium text-brand-700">

                      {SLOT_LABELS[reading.slot]}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">

                    <span className="font-semibold text-slate-900">
                      {reading.value}
                    </span>

                    <span className="ml-1 text-xs text-slate-500">
                      mg/dL
                    </span>

                  </td>
                </tr>
              ))}

            </tbody>

          </table>
        </div>
      )}

      {total > 4 && (
        <Pagination
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={(newLimit) => {
            setLimit(newLimit);
            setPage(1);
          }}
        />
      )}
    </section>
  );
}
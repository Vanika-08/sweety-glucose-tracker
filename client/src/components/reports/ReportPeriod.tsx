import { CalendarRange } from "lucide-react";

import type {
  ReportType,
} from "../../types/report.types";

import { formatDate } from "../../utils/date";

interface ReportPeriodProps {
  type: ReportType;
  startDate: string;
  endDate: string;
}

const labels: Record<ReportType, string> = {
  daily: "Daily Report",
  mtd: "Month-to-Date Report",
  monthly: "Previous Month Report",
};

export default function ReportPeriod({
  type,
  startDate,
  endDate,
}: ReportPeriodProps) {
  return (
    <div className="flex flex-wrap items-center gap-3
      rounded-xl border border-brand-100
      bg-brand-50 p-4">

      <div className="rounded-lg bg-white p-2.5
        text-brand-600">
        <CalendarRange size={22} />
      </div>

      <div>
        <p className="text-sm font-semibold text-brand-800">
          {labels[type]}
        </p>

        <p className="mt-1 text-sm text-brand-700">
          {startDate === endDate
            ? formatDate(startDate)
            : `${formatDate(startDate)} – ${formatDate(endDate)}`}
        </p>
      </div>
    </div>
  );
}
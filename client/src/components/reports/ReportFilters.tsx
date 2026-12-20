import { CalendarDays } from "lucide-react";

import type { ReportType } from "../../types/report.types";

import { REPORT_TYPES } from "../../utils/report";
import { getTodayDate } from "../../utils/date";

interface ReportFiltersProps {
  reportType: ReportType;
  selectedDate: string;
  onTypeChange: (type: ReportType) => void;
  onDateChange: (date: string) => void;
}

export default function ReportFilters({
  reportType,
  selectedDate,
  onTypeChange,
  onDateChange,
}: ReportFiltersProps) {
  const currentType = REPORT_TYPES.find(
    (item) => item.value === reportType
  );

  return (
    <section className="rounded-xl border
      border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex flex-col gap-5
        xl:flex-row xl:items-center xl:justify-between">

        <div
          role="group"
          aria-label="Report type"
          className="grid grid-cols-3 gap-1
            rounded-xl bg-slate-100 p-1"
        >
          {REPORT_TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={reportType === item.value}
              onClick={() => onTypeChange(item.value)}
              className={`rounded-lg px-3 py-3
                text-xs font-semibold transition
                sm:px-5 sm:text-sm
                ${
                  reportType === item.value
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <label
            htmlFor="report-date"
            className="flex items-center gap-2
              text-sm font-medium text-slate-600"
          >
            <CalendarDays size={18} />
            Reference date
          </label>

          <input
            id="report-date"
            type="date"
            value={selectedDate}
            max={getTodayDate()}
            onChange={(event) => {
              const value = event.target.value;

              if (value && value <= getTodayDate()) {
                onDateChange(value);
              }
            }}
            className="rounded-lg border border-slate-300
              bg-white px-3 py-2.5 text-sm
              text-slate-700 outline-none
              focus:border-brand-500"
          />
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {currentType?.description}
      </p>
    </section>
  );
}
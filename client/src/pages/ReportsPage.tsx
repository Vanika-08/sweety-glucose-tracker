import { useState } from "react";
import { RefreshCw } from "lucide-react";

import type {
  ReportType,
} from "../types/report.types";

import useReport from "../hooks/useReport";
import { getTodayDate } from "../utils/date";

import PageHeader from "../components/ui/PageHeader";
import ErrorAlert from "../components/ui/ErrorAlert";
import Button from "../components/ui/Button";

import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import DailyGlucoseChart from "../components/dashboard/DailyGlucoseChart";
import DailyMealSlots from "../components/dashboard/DailyMealSlots";

import ReportFilters from "../components/reports/ReportFilters";
import ReportStatistics from "../components/reports/ReportStatistics";
import MonthlyGlucoseChart from "../components/reports/MonthlyGlucoseChart";
import ReportReadingsTable from "../components/reports/ReportReadingsTable";
import ReportPeriod from "../components/reports/ReportPeriod";

export default function ReportsPage() {
  const [reportType, setReportType] =
    useState<ReportType>("daily");

  const [selectedDate, setSelectedDate] =
    useState(getTodayDate);

  const {
    report,
    isLoading,
    error,
    refetch,
  } = useReport(reportType, selectedDate);

  return (
    <div className="space-y-6">

      <PageHeader
        title="Glucose Reports"
        description="Understand your daily and monthly glucose patterns."
        action={
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg
              border border-slate-300 bg-white px-4 py-3
              text-sm font-medium text-slate-600
              hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh Report
          </button>
        }
      />

      <ReportFilters
        reportType={reportType}
        selectedDate={selectedDate}
        onTypeChange={setReportType}
        onDateChange={setSelectedDate}
      />

      {isLoading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="space-y-4 rounded-xl border
          border-slate-200 bg-white p-6">

          <ErrorAlert message={error} />

          <Button onClick={refetch}>
            Try Again
          </Button>
        </div>
      ) : report ? (
        <>
          <ReportPeriod
            type={reportType}
            startDate={report.startDate}
            endDate={report.endDate}
          />

          {report.isEmpty && (
            <div
              role="status"
              className="rounded-lg border border-blue-200
                bg-blue-50 p-4 text-sm text-blue-700"
            >
              No glucose readings were found for this period.
              Try selecting a different date.
            </div>
          )}

          <ReportStatistics
            statistics={report.statistics}
          />

          {reportType === "daily" ? (
            <div className="grid gap-6 xl:grid-cols-3">

              <div className="min-w-0 xl:col-span-2">
                <DailyGlucoseChart
                  readings={report.readings}
                />
              </div>

              <DailyMealSlots
                readings={report.readings}
              />
            </div>
          ) : (
            <MonthlyGlucoseChart
              readings={report.readings}
            />
          )}

          <ReportReadingsTable
            key={`${reportType}-${selectedDate}`}
            readings={report.readings}
          />
        </>
      ) : null}

      <p className="text-center text-xs text-slate-400">
        All glucose measurements are displayed in mg/dL.
        Reports are for personal tracking purposes.
      </p>

    </div>
  );
}
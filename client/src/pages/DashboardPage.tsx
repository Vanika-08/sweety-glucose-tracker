import { useState } from "react";

import {
  Activity,
  ArrowDown,
  ArrowUp,
  Droplets,
  Plus,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import useReport from "../hooks/useReport";

import {
  getTodayDate,
  formatLongDate,
} from "../utils/date";

import PageHeader from "../components/ui/PageHeader";
import ErrorAlert from "../components/ui/ErrorAlert";
import Button from "../components/ui/Button";

import StatCard from "../components/dashboard/StatCard";
import DailyGlucoseChart from "../components/dashboard/DailyGlucoseChart";
import DailyMealSlots from "../components/dashboard/DailyMealSlots";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";

export default function DashboardPage() {
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(
    getTodayDate
  );

  const {
    report,
    isLoading,
    error,
    refetch,
  } = useReport("daily", selectedDate);

  const statistics = report?.statistics;

  const readings = report?.readings ?? [];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name.split(" ")[0] ?? "User"}!`}
        description="Here's your personal glucose overview."
        action={
          <Link
            to="/readings?action=add"
            className="inline-flex items-center justify-center
              gap-2 rounded-lg bg-brand-600 px-5 py-3
              text-sm font-semibold text-white
              hover:bg-brand-700"
          >
            <Plus size={18} />
            Add Reading
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap items-center
        justify-between gap-4">

        <div className="flex items-center gap-2
          text-sm text-slate-500">

          <CalendarDays size={18} />

          {formatLongDate(selectedDate)}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            aria-label="Select dashboard date"
            value={selectedDate}
            max={getTodayDate()}
            onChange={(event) => {
              const value = event.target.value;

              if (value && value <= getTodayDate()) {
                setSelectedDate(value);
              }
            }}
            className="rounded-lg border border-slate-300
              bg-white px-3 py-2.5 text-sm text-slate-700
              outline-none focus:border-brand-500"
          />

          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            className="rounded-lg border border-slate-300
              bg-white p-2.5 text-slate-600
              hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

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
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4
            sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              label="Average Glucose"
              value={
                statistics?.average != null
                  ? statistics.average.toFixed(1)
                  : null
              }
              unit="mg/dL"
              icon={Activity}
              description="Selected day's average"
              variant="teal"
            />

            <StatCard
              label="Total Readings"
              value={statistics?.count ?? 0}
              unit="/ 4"
              icon={Droplets}
              description="Daily readings recorded"
              variant="blue"
            />

            <StatCard
              label="Minimum Glucose"
              value={statistics?.min ?? null}
              unit="mg/dL"
              icon={ArrowDown}
              description="Lowest reading"
              variant="purple"
            />

            <StatCard
              label="Maximum Glucose"
              value={statistics?.max ?? null}
              unit="mg/dL"
              icon={ArrowUp}
              description="Highest reading"
              variant="amber"
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <DailyGlucoseChart readings={readings} />
            </div>

            <DailyMealSlots readings={readings} />
          </div>

          <div className="mt-6 rounded-xl border
            border-brand-100 bg-brand-50 p-4">

            <p className="text-sm leading-relaxed
              text-brand-800">

              Sweety helps you record and review your
              glucose measurements. It does not provide
              medical diagnoses or replace professional
              medical advice.

            </p>
          </div>
        </>
      )}
    </div>
  );
}
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import type {
  ReportReading,
} from "../../types/report.types";

import { getDailyAverages } from "../../utils/report";
import { formatDate } from "../../utils/date";

import EmptyState from "../ui/EmptyState";

interface MonthlyGlucoseChartProps {
  readings: ReportReading[];
}

export default function MonthlyGlucoseChart({
  readings,
}: MonthlyGlucoseChartProps) {
  const chartData = getDailyAverages(readings).map(
    (item) => ({
      ...item,
      label: formatDate(item.date)
        .split(" ")
        .slice(0, 2)
        .join(" "),
    })
  );

  return (
    <section className="min-w-0 rounded-xl border
      border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="text-lg font-semibold text-slate-900">
        Glucose Trend
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Average glucose measurements for each recorded day.
      </p>

      {chartData.length === 0 ? (
        <EmptyState
          title="No glucose data"
          description="There are no readings for this report period."
        />
      ) : (
        <div className="mt-6 h-80 w-full">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={chartData}
              margin={{
                top: 15,
                right: 10,
                bottom: 5,
                left: 0,
              }}
            >
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              <YAxis
                domain={[0, "auto"]}
                axisLine={false}
                tickLine={false}
                width={40}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              <Tooltip
                formatter={(value) => [
                  `${value} mg/dL`,
                  "Daily Average",
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                }}
              />

              <Legend />

              <Bar
                dataKey="average"
                name="Daily Average"
                fill="#0d9488"
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>

          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
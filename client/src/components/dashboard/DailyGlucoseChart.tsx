import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import type {
  ReportReading,
} from "../../types/report.types";

import type {
  GlucoseSlot,
} from "../../types/reading.types";

import { GLUCOSE_SLOTS } from "../../utils/glucose";

import EmptyState from "../ui/EmptyState";

interface DailyGlucoseChartProps {
  readings: ReportReading[];
}

const shortLabels: Record<GlucoseSlot, string> = {
  MORNING_FASTING: "Fasting",
  AFTER_BREAKFAST: "Breakfast",
  AFTER_LUNCH: "Lunch",
  AFTER_DINNER: "Dinner",
};

export default function DailyGlucoseChart({
  readings,
}: DailyGlucoseChartProps) {
  const chartData = GLUCOSE_SLOTS.map((slot) => {
    const reading = readings.find(
      (item) => item.slot === slot.value
    );

    return {
      slot: shortLabels[slot.value],
      glucose: reading?.value ?? null,
    };
  });

  return (
    <section className="min-w-0 rounded-xl border
      border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="text-lg font-semibold text-slate-900">
        Daily Glucose Overview
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Glucose measurements across meal slots.
      </p>

      {readings.length === 0 ? (
        <EmptyState
          title="No glucose data"
          description="There are no readings for the selected date."
        />
      ) : (
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 15,
                right: 15,
                bottom: 5,
                left: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#e2e8f0"
                vertical={false}
              />

              <XAxis
                dataKey="slot"
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, "auto"]}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                axisLine={false}
                tickLine={false}
                width={40}
              />

              <Tooltip
                formatter={(value) => [
                  `${value} mg/dL`,
                  "Glucose",
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                }}
              />

              <Line
                type="linear"
                dataKey="glucose"
                stroke="#0d9488"
                strokeWidth={3}
                connectNulls={false}
                dot={{
                  r: 5,
                  fill: "#0d9488",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
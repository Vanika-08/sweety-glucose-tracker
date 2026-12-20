import {
  Sunrise,
  Coffee,
  Utensils,
  Moon,
  CheckCircle,
  CircleDashed,
} from "lucide-react";

import type {
  ReportReading,
} from "../../types/report.types";

import { GLUCOSE_SLOTS } from "../../utils/glucose";

interface DailyMealSlotsProps {
  readings: ReportReading[];
}

const slotIcons = {
  MORNING_FASTING: Sunrise,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Utensils,
  AFTER_DINNER: Moon,
};

export default function DailyMealSlots({
  readings,
}: DailyMealSlotsProps) {
  return (
    <section className="rounded-xl border
      border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Daily Meal Slots
        </h2>

        <span className="rounded-full bg-brand-50
          px-3 py-1.5 text-xs font-medium text-brand-700">
          {readings.length}/4
        </span>
      </div>

      <p className="mt-1 text-sm text-slate-500">
        Track your daily reading completion.
      </p>

      <div className="mt-5 h-2 overflow-hidden
        rounded-full bg-slate-100">

        <div
          className="h-full rounded-full bg-brand-600
            transition-all duration-300"
          style={{
            width: `${(readings.length / 4) * 100}%`,
          }}
        />
      </div>

      <div className="mt-5 divide-y divide-slate-100">
        {GLUCOSE_SLOTS.map((slot) => {
          const reading = readings.find(
            (item) => item.slot === slot.value
          );

          const Icon = slotIcons[slot.value];

          return (
            <div
              key={slot.value}
              className="flex items-center gap-3 py-4"
            >
              <div className="rounded-lg bg-slate-50
                p-2.5 text-slate-500">
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium
                  text-slate-700">
                  {slot.label}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {reading ? "Recorded" : "Not recorded"}
                </p>
              </div>

              {reading ? (
                <>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {reading.value}
                    </p>

                    <p className="text-xs text-slate-400">
                      mg/dL
                    </p>
                  </div>

                  <CheckCircle
                    size={18}
                    className="shrink-0 text-brand-600"
                  />
                </>
              ) : (
                <CircleDashed
                  size={20}
                  className="shrink-0 text-slate-300"
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
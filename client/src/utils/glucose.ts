import type { GlucoseSlot } from "../types/reading.types";

export const GLUCOSE_SLOTS: {
  value: GlucoseSlot;
  label: string;
}[] = [
  {
    value: "MORNING_FASTING",
    label: "Morning (Fasting)",
  },
  {
    value: "AFTER_BREAKFAST",
    label: "After Breakfast",
  },
  {
    value: "AFTER_LUNCH",
    label: "After Lunch",
  },
  {
    value: "AFTER_DINNER",
    label: "After Dinner",
  },
];

export const SLOT_LABELS: Record<GlucoseSlot, string> = {
  MORNING_FASTING: "Morning (Fasting)",
  AFTER_BREAKFAST: "After Breakfast",
  AFTER_LUNCH: "After Lunch",
  AFTER_DINNER: "After Dinner",
};
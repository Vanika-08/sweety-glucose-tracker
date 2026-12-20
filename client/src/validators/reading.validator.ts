import { z } from "zod";
import { getTodayDate } from "../utils/date";

export const readingSchema = z.object({
  date: z
    .string()
    .min(1, "Date is required.")
    .refine((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Please enter a valid date.")
    .refine(
      (value) => value <= getTodayDate(),
      "Future dates are not allowed."
    ),

  slot: z.enum([
    "MORNING_FASTING",
    "AFTER_BREAKFAST",
    "AFTER_LUNCH",
    "AFTER_DINNER",
  ]),

  value: z
    .number({
      error: "Please enter a valid glucose value.",
    })
    .int("Glucose value must be a whole number.")
    .min(40, "Glucose value must be at least 40 mg/dL.")
    .max(600, "Glucose value cannot exceed 600 mg/dL."),
});

export type ReadingFormData = z.infer<typeof readingSchema>;
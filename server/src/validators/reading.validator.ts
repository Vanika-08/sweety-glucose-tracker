import { z } from "zod";
import { GlucoseSlot } from "@prisma/client";
import { getTodayDate, isValidDate } from "../utils/date";

const dateSchema = z
  .string()
  .refine(isValidDate, {
    message: "Please enter a valid date in YYYY-MM-DD format.",
  })
  .refine((date) => date <= getTodayDate(), {
    message: "Future dates are not allowed.",
  });

export const createReadingSchema = z.object({
  date: dateSchema,

  slot: z.nativeEnum(GlucoseSlot),

  value: z
    .number()
    .int("Glucose value must be a whole number.")
    .min(40, "Glucose value must be at least 40 mg/dL.")
    .max(600, "Glucose value cannot exceed 600 mg/dL."),
}).strict();

export const updateReadingSchema = createReadingSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateReadingInput = z.infer<
  typeof createReadingSchema
>;

export type UpdateReadingInput = z.infer<
  typeof updateReadingSchema
>;

export const paginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),
});

export type PaginationInput = z.infer<
  typeof paginationSchema
>;
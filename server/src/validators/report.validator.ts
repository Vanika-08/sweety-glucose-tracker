import { z } from "zod";
import { getTodayDate, isValidDate } from "../utils/date";

export const reportQuerySchema = z.object({
  date: z
    .string()
    .refine(isValidDate, {
      message: "Please enter a valid date in YYYY-MM-DD format.",
    })
    .refine((date) => date <= getTodayDate(), {
      message: "Future dates are not allowed.",
    }),
});

export type ReportQueryInput = z.infer<
  typeof reportQuerySchema
>;
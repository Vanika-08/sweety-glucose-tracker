import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name is too long."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .toLowerCase(),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters.")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password is too long."
    ),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required."),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 charecters long"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 charecters long"),
});

export const createUserSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  role: z.enum(["viewer", "analyst", "admin"]).optional().default("viewer"),
});

export const updateUserSchema = z.object({
  role: z.enum(["viewer", "analyst", "admin"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const createRecordSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  type: z.enum(["income", "expense"], {
    errorMap: () => ({ message: "Type must be 'income' or 'expense'" }),
  }),
  category: z.string().min(1, "Category is required").max(50),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date format",
  }),
  notes: z.string().max(500).optional().default(""),
});

export const updateRecordSchema = z.object({
  amount: z.number().positive("Amount must be a positive number").optional(),
  type: z.enum(["income", "expense"]).optional(),
  category: z.string().min(1).max(50).optional(),
  date: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Invalid date format",
    })
    .optional(),
  notes: z.string().max(500).optional(),
});

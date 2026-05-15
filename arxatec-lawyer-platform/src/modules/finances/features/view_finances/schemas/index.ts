import {
  FinanceExpenseCategory,
  FinanceIncomeCategory,
  FinancePaymentMethod,
  FinanceStatus,
} from "@/types";
import z from "zod";

export const createIncomeSchema = z.object({
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0.01, {
      message: "La cantidad tiene que ser al menos 0.01",
    }),
  description: z
    .string()
    .max(255, "La descripción no puede tener más de 255 caracteres.")
    .optional(),
  category: z.enum(Object.values(FinanceIncomeCategory)),
  payment_method: z
    .enum(Object.values(FinancePaymentMethod))
    .nullable()
    .optional(),
  date: z.date().optional(),
  case_id: z.string().optional(),
  status: z.enum(Object.values(FinanceStatus)).optional(),
});

export const createExpenseSchema = z.object({
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0.01, {
      message: "La cantidad tiene que ser al menos 0.01",
    }),
  category: z.enum(Object.values(FinanceExpenseCategory)),
  description: z.string().optional(),
  payment_method: z
    .enum(Object.values(FinancePaymentMethod))
    .nullable()
    .optional(),
  date: z.date().optional(),
  case_id: z.string().optional(),
  status: z.enum(Object.values(FinanceStatus)).optional(),
});

export const updateIncomeSchema = z.object({
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0.01, {
      message: "La cantidad tiene que ser al menos 0.01",
    }),
  description: z.string().optional(),
  category: z.enum(Object.values(FinanceIncomeCategory)),
  payment_method: z
    .enum(Object.values(FinancePaymentMethod))
    .nullable()
    .optional(),
  date: z.date().optional(),
  case_id: z.string().optional(),
  status: z.enum(Object.values(FinanceStatus)).optional(),
});

export const updateExpenseSchema = z.object({
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0.01, {
      message: "La cantidad tiene que ser al menos 0.01",
    }),
  category: z.enum(Object.values(FinanceExpenseCategory)),
  description: z.string().optional(),
  payment_method: z
    .enum(Object.values(FinancePaymentMethod))
    .nullable()
    .optional(),
  date: z.date().optional(),
  case_id: z.string().optional(),
  status: z.enum(Object.values(FinanceStatus)).optional(),
});

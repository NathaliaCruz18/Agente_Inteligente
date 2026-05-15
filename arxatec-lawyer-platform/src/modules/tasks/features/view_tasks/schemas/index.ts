import { TASK_PRIORITIES } from "@/types";
import z from "zod";

/** FormSelect puede enviar "" cuando no hay selección; el API admite prioridad ausente. */
const optionalTaskPrioritySchema = z
  .union([
    z.enum(TASK_PRIORITIES),
    z.literal(""),
    z.null(),
    z.undefined(),
  ])
  .transform((v) =>
    v === "" || v === null || v === undefined ? undefined : v
  )
  .pipe(z.enum(TASK_PRIORITIES).optional());

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .min(3, "El título es requerido")
      .max(100, "El título no puede exceder 100 caracteres"),
    description: z.string().optional(),
    column_id: z.string().min(1, "La columna es requerida"),
    start_date: z.date().optional(),
    due_date: z.date().optional(),
    case_id: z.string().optional(),
    parent_id: z.string().optional(),
    assigned_to_user_id: z.string().uuid().optional().nullable(),
    tag_ids: z.array(z.string().uuid()).max(20).optional(),
    priority: optionalTaskPrioritySchema.optional(),
  })
  .refine(
    (data) => {
      if (!data.start_date || !data.due_date) return true;

      return data.start_date <= data.due_date;
    },
    {
      message: "La fecha de inicio debe ser anterior o igual a la fecha de fin",
      path: ["due_date"],
    }
  );

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .min(1, "El título es requerido")
      .max(100, "El título no puede exceder 100 caracteres"),
    description: z.string().optional(),
    column_id: z.string().min(1, "La columna es requerida"),
    start_date: z.date().optional(),
    due_date: z.date().optional(),
    case_id: z.string().optional(),
    assigned_to_user_id: z.string().uuid().optional().nullable(),
    tag_ids: z.array(z.string().uuid()).max(20).optional(),
    priority: optionalTaskPrioritySchema.optional(),
  })
  .refine(
    (data) => {
      if (!data.start_date || !data.due_date) return true;

      return data.start_date <= data.due_date;
    },
    {
      message: "La fecha de inicio debe ser anterior o igual a la fecha de fin",
      path: ["due_date"],
    }
  );

import type z from "zod";
import type { createTaskSchema, updateTaskSchema } from "../schemas";

/** Valores del formulario (p. ej. prioridad "" o null desde el select). */
export type CreateTaskFormValues = z.input<typeof createTaskSchema>;
/** Payload validado / API (prioridad normalizada a `undefined` si no aplica). */
export type CreateTaskType = z.output<typeof createTaskSchema>;

export type UpdateTaskFormValues = z.input<typeof updateTaskSchema>;
export type UpdateTaskType = z.output<typeof updateTaskSchema>;

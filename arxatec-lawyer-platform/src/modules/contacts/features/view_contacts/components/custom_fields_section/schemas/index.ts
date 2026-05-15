import { z } from "zod";

export const customFieldFormSchema = z.object({
  type: z.enum(["text", "number", "date", "checkbox"]),
  title: z
    .string()
    .trim()
    .min(1, "El título es obligatorio")
    .max(60, "El título no puede superar 60 caracteres"),
  description: z.union([
    z.literal(""),
    z
      .string()
      .min(1)
      .max(160, "La descripción no puede superar 160 caracteres"),
  ]),
});

export type CustomFieldFormValues = z.infer<typeof customFieldFormSchema>;

/** Solo el valor del campo (edición inline en tabla). */
export const customFieldValueOnlySchema = z.object({
  value: z.string(),
});

export type CustomFieldValueOnlyValues = z.infer<
  typeof customFieldValueOnlySchema
>;

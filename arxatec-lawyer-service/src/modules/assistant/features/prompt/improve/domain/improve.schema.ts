import { z } from 'zod';

export const ImprovePromptBodySchema = z.object({
  query: z
    .string({
      required_error: 'El texto de la consulta es obligatorio',
      invalid_type_error: 'El texto de la consulta debe ser una cadena',
    })
    .trim()
    .min(1, 'La consulta no puede estar vacía')
    .max(2000, 'La consulta no puede superar los 2000 caracteres'),
});

export const ImprovePromptLlmSchema = z.object({
  items: z.array(
    z.object({
      question: z.string(),
      answers: z.array(z.string()).optional(),
    }),
  ),
});

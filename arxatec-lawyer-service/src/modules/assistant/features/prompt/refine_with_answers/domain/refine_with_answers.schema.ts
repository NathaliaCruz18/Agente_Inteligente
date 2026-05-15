import { z } from 'zod';

const qaPairSchema = z.object({
  question: z
    .string({
      required_error: 'Cada pregunta debe ser una cadena',
      invalid_type_error: 'Cada pregunta debe ser una cadena',
    })
    .trim()
    .min(1, 'La pregunta no puede estar vacía')
    .max(2000, 'La pregunta no puede superar los 2000 caracteres'),
  answer: z
    .string({
      required_error: 'Cada respuesta debe ser una cadena',
      invalid_type_error: 'Cada respuesta debe ser una cadena',
    })
    .trim()
    .min(1, 'La respuesta no puede estar vacía')
    .max(8000, 'La respuesta no puede superar los 8000 caracteres'),
});

export const RefineWithAnswersBodySchema = z.object({
  query: z
    .string({
      required_error: 'El texto de la consulta es obligatorio',
      invalid_type_error: 'El texto de la consulta debe ser una cadena',
    })
    .trim()
    .min(1, 'La consulta no puede estar vacía')
    .max(2000, 'La consulta no puede superar los 2000 caracteres'),
  questions: z
    .array(qaPairSchema)
    .max(20, 'Como máximo 20 pares pregunta-respuesta')
    .default([]),
});

export const RefineWithAnswersLlmSchema = z.object({
  improved_query: z.string(),
});

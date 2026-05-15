import { z } from 'zod';

export const GetSchema = z.object({
  with_task: z.string().optional(),
  case_id: z.string().optional(),
});

export const GetParametersSchema = z.object({
  id: z.string(),
});

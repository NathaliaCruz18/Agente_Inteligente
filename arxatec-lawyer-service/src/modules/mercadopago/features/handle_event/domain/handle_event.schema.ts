import { z } from 'zod';

export const HandleEventSchema = z.object({
  id: z.number().optional(),
  live_mode: z.boolean().optional(),
  type: z.string().min(1).optional(),
  date_created: z.string().min(1).optional(),
  application_id: z.number().optional(),
  user_id: z.union([z.number(), z.string()]).optional(),
  version: z.number().optional(),
  api_version: z.string().min(1).optional(),
  action: z.string().min(1).optional(),
  data: z
    .object({
      id: z.string().min(1).optional(),
    })
    .optional(),
  topic: z.string().min(1).optional(),
  resource: z.string().min(1).optional(),
});
import { z } from 'zod';

export const GetSchema = z.object({
  id: z.string().uuid(),
});

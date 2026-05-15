import { z } from 'zod';

export const HandleEventSchema = z.object({
  signature: z.string().min(1),
  payload: z.instanceof(Buffer),
});

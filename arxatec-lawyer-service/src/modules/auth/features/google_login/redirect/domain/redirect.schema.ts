import { z } from 'zod';

export const OAuthStateSchema = z.object({
  state: z.string().min(8, 'Invalid OAuth state').optional(),
});

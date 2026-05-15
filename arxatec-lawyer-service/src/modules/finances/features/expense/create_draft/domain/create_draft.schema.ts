import { z } from 'zod';

export const CreateDraftBodySchema = z.object({});

export type CreateDraftBody = z.infer<typeof CreateDraftBodySchema>;

import { z } from 'zod';

export const CreateDraftBodySchema = z.object({}).strict().default({});

export type CreateDraftBody = z.infer<typeof CreateDraftBodySchema>;
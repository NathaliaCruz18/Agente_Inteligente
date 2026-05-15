import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

export const CreateDraftBodySchema = z.object({
  space_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.SPACE_ID_REQUIRED_FOR_DRAFT_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.SPACE_ID_REQUIRED_FOR_DRAFT_ERROR,
    })
    .min(1, KANBAN_TASKS_MESSAGES.SPACE_ID_REQUIRED_FOR_DRAFT_ERROR),
});

export type CreateDraftBody = z.infer<typeof CreateDraftBodySchema>;

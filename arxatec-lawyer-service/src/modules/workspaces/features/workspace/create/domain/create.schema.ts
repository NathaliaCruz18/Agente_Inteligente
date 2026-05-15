import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  name: z
    .string({ required_error: WORKSPACES_MESSAGES.NAME_REQUIRED_ERROR })
    .min(3, WORKSPACES_MESSAGES.NAME_MIN_LENGTH_ERROR)
    .max(100, WORKSPACES_MESSAGES.NAME_MAX_LENGTH_ERROR)
    .trim(),
});

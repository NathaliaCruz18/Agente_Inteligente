import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export const UpdateParamsSchema = z.object({
  workspace_id: z.string().uuid(WORKSPACES_MESSAGES.WORKSPACE_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z.object({
  name: z
    .string({ required_error: WORKSPACES_MESSAGES.NAME_REQUIRED_ERROR })
    .min(3, WORKSPACES_MESSAGES.NAME_MIN_LENGTH_ERROR)
    .max(100, WORKSPACES_MESSAGES.NAME_MAX_LENGTH_ERROR)
    .trim()
    .optional(),
  isNewAvatar: z
    .preprocess((value) => {
      if (value === 'true') return true;
      if (value === 'false') return false;
      return value;
    }, z.boolean())
    .optional(),
});

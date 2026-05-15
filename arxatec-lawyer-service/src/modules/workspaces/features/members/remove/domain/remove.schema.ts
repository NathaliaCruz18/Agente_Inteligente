import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export const RemoveSchema = z.object({
  user_id: z
    .string({ required_error: WORKSPACES_MESSAGES.USER_ID_REQUIRED_ERROR })
    .uuid(WORKSPACES_MESSAGES.USER_ID_INVALID_FORMAT_ERROR),
});

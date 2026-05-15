import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export const GetInvitationsSchema = z.object({
  workspace_id: z
    .string({ required_error: WORKSPACES_MESSAGES.WORKSPACE_ID_INVALID_FORMAT_ERROR })
    .uuid(WORKSPACES_MESSAGES.WORKSPACE_ID_INVALID_FORMAT_ERROR),
});

import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export const AcceptInvitationSchema = z.object({
  invitation_id: z
    .string({ required_error: WORKSPACES_MESSAGES.INVITATION_ID_REQUIRED_ERROR })
    .uuid(WORKSPACES_MESSAGES.INVITATION_ID_INVALID_FORMAT_ERROR),
});

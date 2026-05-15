import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';

export const InviteSchema = z.object({
  email: z
    .string({ required_error: WORKSPACES_MESSAGES.EMAIL_REQUIRED_ERROR })
    .email(WORKSPACES_MESSAGES.EMAIL_INVALID_FORMAT_ERROR)
    .trim(),
  role: z
    .enum([WORKSPACE_ROLES.OWNER, WORKSPACE_ROLES.ADMIN, WORKSPACE_ROLES.MEMBER], {
      errorMap: () => ({
        message: WORKSPACES_MESSAGES.ROLE_INVALID_ERROR,
      }),
    })
    .default(WORKSPACE_ROLES.MEMBER)
    .optional(),
});

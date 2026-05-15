import { z } from 'zod';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';

export const UpdateRoleSchema = z.object({
  user_id: z
    .string({ required_error: WORKSPACES_MESSAGES.USER_ID_REQUIRED_ERROR })
    .uuid(WORKSPACES_MESSAGES.USER_ID_INVALID_FORMAT_ERROR),
  role: z.nativeEnum(WORKSPACE_ROLES, {
    required_error: WORKSPACES_MESSAGES.ROLE_REQUIRED_ERROR,
  }),
});

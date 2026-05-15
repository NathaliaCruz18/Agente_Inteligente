import { z } from 'zod';
import { UpdateRoleSchema } from './update_role.schema';

export type UpdateRoleRequest = z.infer<typeof UpdateRoleSchema>;

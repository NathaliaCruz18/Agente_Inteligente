import { z } from 'zod';
import { InviteSchema } from './invite.schema';

export type InviteRequest = z.infer<typeof InviteSchema>;

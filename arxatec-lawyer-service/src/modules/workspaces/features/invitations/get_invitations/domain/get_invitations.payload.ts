import { z } from 'zod';
import { GetInvitationsSchema } from './get_invitations.schema';

export type GetInvitationsRequest = z.infer<typeof GetInvitationsSchema>;

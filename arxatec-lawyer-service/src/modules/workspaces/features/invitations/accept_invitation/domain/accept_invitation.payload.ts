import { z } from 'zod';
import { AcceptInvitationSchema } from './accept_invitation.schema';

export type AcceptInvitationRequest = z.infer<typeof AcceptInvitationSchema>;

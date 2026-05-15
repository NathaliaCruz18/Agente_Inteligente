import { z } from 'zod';
import { CancelInvitationSchema } from './cancel_invitation.schema';

export type CancelInvitationRequest = z.infer<typeof CancelInvitationSchema>;

import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { acceptInvitationController } from './accept_invitation.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/accept', authenticateTokenJwt, acceptInvitationController);

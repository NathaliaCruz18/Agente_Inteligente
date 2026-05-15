import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { getMyInvitationsController } from './get_my_invitations.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/me', authenticateTokenJwt, getMyInvitationsController);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { cancelInvitationController } from './cancel_invitation.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/cancel', authenticateTokenJwt, validateWorkspaceAccess, cancelInvitationController);

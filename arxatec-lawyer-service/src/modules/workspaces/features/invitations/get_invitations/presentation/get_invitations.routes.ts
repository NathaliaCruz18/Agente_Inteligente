import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getInvitationsController } from './get_invitations.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, getInvitationsController);

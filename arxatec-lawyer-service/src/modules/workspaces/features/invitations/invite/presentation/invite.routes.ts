import { Router } from 'express';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceUserCapacity,
} from '../../../../../../middlewares';
import { inviteController } from './invite.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceUserCapacity,
  inviteController,
);
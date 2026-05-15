import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getTaskMessagesController } from './get.controller';

export const router = Router({
  mergeParams: true,
});

router.get(
  '/:task_id/chat',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  getTaskMessagesController,
);

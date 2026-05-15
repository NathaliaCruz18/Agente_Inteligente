import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { createMessageController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/:task_id/chat',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  createMessageController,
);

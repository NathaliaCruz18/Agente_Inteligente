import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { updateTagController } from './update.controller';

export const router = Router({
  mergeParams: true,
});

router.patch(
  '/tags/:tag_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  updateTagController,
);

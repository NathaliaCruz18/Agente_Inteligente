import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteTagController } from './delete.controller';

export const router = Router({
  mergeParams: true,
});

router.delete(
  '/tags/:tag_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteTagController,
);

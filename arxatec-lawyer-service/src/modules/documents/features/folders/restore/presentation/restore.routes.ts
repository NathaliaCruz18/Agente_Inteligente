import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { restoreController } from './restore.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/restore/:id', authenticateTokenJwt, validateWorkspaceAccess, restoreController);

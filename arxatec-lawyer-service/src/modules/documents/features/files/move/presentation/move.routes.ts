import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { moveController } from './move.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/move', authenticateTokenJwt, validateWorkspaceAccess, moveController);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getController } from './get.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/:id', authenticateTokenJwt, validateWorkspaceAccess, getController);

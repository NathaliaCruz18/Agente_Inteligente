import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { createController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/:id', authenticateTokenJwt, validateWorkspaceAccess, createController);

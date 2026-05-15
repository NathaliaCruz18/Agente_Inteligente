import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { createTagController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/tags', authenticateTokenJwt, validateWorkspaceAccess, createTagController);

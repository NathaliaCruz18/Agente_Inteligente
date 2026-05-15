import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { createController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/:id', authenticateTokenJwt, validateWorkspaceAccess, createController);

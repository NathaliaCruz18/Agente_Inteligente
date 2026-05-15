import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { takeController } from './take.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/:id/take', authenticateTokenJwt, validateWorkspaceAccess, takeController);

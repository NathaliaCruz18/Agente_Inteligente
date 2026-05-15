import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { updateController } from './update.controller';

export const router = Router({
  mergeParams: true,
});

router.put('/:id', authenticateTokenJwt, validateWorkspaceAccess, updateController);

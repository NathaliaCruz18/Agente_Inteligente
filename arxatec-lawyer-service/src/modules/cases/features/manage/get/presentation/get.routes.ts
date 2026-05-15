import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares/authenticate_token_jwt';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { getController } from './get.controller';

export const router = Router({
  mergeParams: true,
});
router.get('/:id', authenticateTokenJwt, validateWorkspaceAccess, getController);

import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { deleteController } from './delete.controller';

export const router = Router({
  mergeParams: true,
});

router.delete('/:id', authenticateTokenJwt, validateWorkspaceAccess, deleteController);

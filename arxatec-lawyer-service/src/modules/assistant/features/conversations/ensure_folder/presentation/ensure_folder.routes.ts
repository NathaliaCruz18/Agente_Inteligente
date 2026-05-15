import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { ensureFolderController } from './ensure_folder.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/:id/ensure-folder',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  ensureFolderController,
);

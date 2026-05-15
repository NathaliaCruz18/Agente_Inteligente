import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { updateStatusController } from './update_status.controller';

export const router = Router({
  mergeParams: true,
});

router.patch(
  '/update-status/:id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  updateStatusController,
);

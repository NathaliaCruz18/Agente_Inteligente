import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { archiveController } from './archive.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/archive/:id', authenticateTokenJwt, validateWorkspaceAccess, archiveController);

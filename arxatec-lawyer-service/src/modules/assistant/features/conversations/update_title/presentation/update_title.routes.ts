import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { updateTitleController } from './update_title.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/:id/title', authenticateTokenJwt, validateWorkspaceAccess, updateTitleController);

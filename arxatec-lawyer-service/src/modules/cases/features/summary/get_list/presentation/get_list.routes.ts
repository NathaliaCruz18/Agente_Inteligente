import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { getListController } from './get_list.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/:case_id', authenticateTokenJwt, validateWorkspaceAccess, getListController);

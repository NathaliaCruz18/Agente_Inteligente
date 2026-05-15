import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { getController } from './get.controller';

export const router = Router({
    mergeParams: true,
});

router.get('/:document_id', authenticateTokenJwt, validateWorkspaceAccess, getController);
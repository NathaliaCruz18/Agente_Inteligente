import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { improvePromptController } from './improve.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/improve', authenticateTokenJwt, validateWorkspaceAccess, improvePromptController);

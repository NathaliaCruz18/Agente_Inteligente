import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { createDraftController } from './create_draft.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/draft', authenticateTokenJwt, validateWorkspaceAccess, createDraftController);

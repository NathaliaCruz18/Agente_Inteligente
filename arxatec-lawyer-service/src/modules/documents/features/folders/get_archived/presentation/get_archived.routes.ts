import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getArchivedController } from './get_archived.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/archived', authenticateTokenJwt, validateWorkspaceAccess, getArchivedController);

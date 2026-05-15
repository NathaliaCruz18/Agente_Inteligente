import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { archiveController } from './archive.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/archive/:id', authenticateTokenJwt, validateWorkspaceAccess, archiveController);

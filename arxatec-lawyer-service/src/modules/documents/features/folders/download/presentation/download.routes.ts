import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { downloadController } from './download.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/download', authenticateTokenJwt, validateWorkspaceAccess, downloadController);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getFileUrlController } from './get_url.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/url/:id', authenticateTokenJwt, validateWorkspaceAccess, getFileUrlController);

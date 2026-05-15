import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListTagsController } from './get_list.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/tags', authenticateTokenJwt, validateWorkspaceAccess, getListTagsController);

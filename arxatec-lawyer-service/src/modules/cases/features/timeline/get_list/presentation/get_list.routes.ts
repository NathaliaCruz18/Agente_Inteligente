import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/:case_id', authenticateTokenJwt, validateWorkspaceAccess, getListController);

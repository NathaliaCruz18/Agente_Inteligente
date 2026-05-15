import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/:space_id', authenticateTokenJwt, validateWorkspaceAccess, getListController);

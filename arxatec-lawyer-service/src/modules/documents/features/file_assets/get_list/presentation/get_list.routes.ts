import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getFileVersionsController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/:file_id', authenticateTokenJwt, validateWorkspaceAccess, getFileVersionsController);

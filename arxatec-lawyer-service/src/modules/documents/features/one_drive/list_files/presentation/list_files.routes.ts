import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { listFilesController } from './list_files.controller';

export const router = Router({ mergeParams: true });

router.get('/files', authenticateTokenJwt, validateWorkspaceAccess, listFilesController);

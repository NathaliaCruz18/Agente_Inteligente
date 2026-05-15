import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getFileController } from './get_file.controller';

export const router = Router({ mergeParams: true });

router.get(
  '/files/:file_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  getFileController,
);

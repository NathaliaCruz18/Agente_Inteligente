import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { downloadFileController } from './download_file.controller';

export const router = Router({ mergeParams: true });

router.get(
  '/files/:file_id/download',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  downloadFileController,
);

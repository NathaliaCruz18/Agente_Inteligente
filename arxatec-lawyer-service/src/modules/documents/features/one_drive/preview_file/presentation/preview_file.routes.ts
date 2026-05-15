import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { previewOneDriveFileController } from './preview_file.controller';

export const router = Router({ mergeParams: true });

router.get(
  '/files/:file_id/preview',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  previewOneDriveFileController,
);

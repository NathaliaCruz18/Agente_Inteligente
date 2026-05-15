import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteFileVersionController } from './delete.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/:asset_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteFileVersionController,
);
import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { disconnectOneDriveController } from './disconnect.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  disconnectOneDriveController,
);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { disconnectGoogleDriveController } from './disconnect.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  disconnectGoogleDriveController,
);

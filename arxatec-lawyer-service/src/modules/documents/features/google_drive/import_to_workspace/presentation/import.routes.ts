import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { importGoogleDriveToWorkspaceController } from './import.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/files/import',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  importGoogleDriveToWorkspaceController,
);

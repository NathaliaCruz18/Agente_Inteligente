import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { importOneDriveToWorkspaceController } from './import.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/files/import',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  importOneDriveToWorkspaceController,
);

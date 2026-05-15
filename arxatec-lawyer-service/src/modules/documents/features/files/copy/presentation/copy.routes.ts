import { Router } from 'express';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
} from '../../../../../../middlewares';
import { copyFilesController } from './copy.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/copy',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  copyFilesController,
);
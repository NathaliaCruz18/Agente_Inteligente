import { Router } from 'express';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceCaseCapacity,
} from '../../../../../../middlewares';
import { createController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceCaseCapacity,
  createController,
);
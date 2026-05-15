import { Router } from 'express';
import { quotaController } from './quota.controller';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
} from '../../../../../../middlewares';

export const router = Router({
  mergeParams: true,
});

router.get(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  quotaController,
);
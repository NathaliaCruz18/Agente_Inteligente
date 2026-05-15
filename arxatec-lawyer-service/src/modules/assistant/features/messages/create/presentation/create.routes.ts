import { Router } from 'express';
import multer from 'multer';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceAiCreditsCapacity,
} from '../../../../../../middlewares';

import { createController } from './create.controller';

const multerInstance = multer({ storage: multer.memoryStorage() });

export const router = Router({
  mergeParams: true,
});

router.post(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceAiCreditsCapacity,
  multerInstance.array('file', 20),
  createController,
);
import { Router } from 'express';
import multer from 'multer';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceStorageCapacity,
} from '../../../../../../middlewares';
import { uploadController } from './upload.controller';

export const router = Router({
  mergeParams: true,
});

const multerInstance = multer({ storage: multer.memoryStorage() });

router.post(
  '/upload',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  multerInstance.single('file'),
  requireWorkspaceStorageCapacity,
  uploadController,
);
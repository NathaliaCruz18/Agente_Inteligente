import { Router } from 'express';
import multer from 'multer';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  requireWorkspaceStorageCapacity,
} from '../../../../../../middlewares';
import { uploadFileAssetController } from './upload.controller';

export const router = Router({ mergeParams: true });

const multerInstance = multer({ storage: multer.memoryStorage() });

router.post(
  '/:file_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  multerInstance.single('file'),
  requireWorkspaceStorageCapacity,
  uploadFileAssetController,
);
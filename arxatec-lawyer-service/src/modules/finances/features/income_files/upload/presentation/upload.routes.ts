import { Router } from 'express';
import multer from 'multer';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { uploadIncomeFileController } from './upload.controller';

export const router = Router({ mergeParams: true });

const multerInstance = multer({ storage: multer.memoryStorage() });

router.post(
  '/:income_id/attachments/upload',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  multerInstance.single('file'),
  uploadIncomeFileController,
);

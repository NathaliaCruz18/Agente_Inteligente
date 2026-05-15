import { Router } from 'express';
import multer from 'multer';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { speechToTextController } from './speech_to_text.controller';

export const router = Router({
  mergeParams: true,
});

const multerInstance = multer({ storage: multer.memoryStorage() });

router.post(
  '/speech-to-text',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  multerInstance.single('file'),
  speechToTextController,
);


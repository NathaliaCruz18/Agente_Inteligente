import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { onboardingUpdateController } from './onboarding_update.controller';
import multer from 'multer';

export const router = Router();
const multerInstance = multer({ storage: multer.memoryStorage() });

router.put(
  '/onboarding',
  authenticateTokenJwt,
  multerInstance.single('profile_image'),
  onboardingUpdateController,
);

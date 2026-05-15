import { Router } from 'express';
import { verifyLicenseController } from './verify_license.controller';
import { authenticateTokenJwt } from '../../../../../../middlewares';

export const router = Router();

router.get('/verify-license', authenticateTokenJwt, verifyLicenseController);

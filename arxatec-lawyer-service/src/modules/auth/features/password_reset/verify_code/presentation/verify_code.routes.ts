import { Router } from 'express';
import { verifyCodeController } from './verify_code.controller';

export const router = Router();

router.post('/verify-code', verifyCodeController);

import { Router } from 'express';
import { resendController } from './resend.controller';

export const router = Router();

router.post('/resend', resendController);

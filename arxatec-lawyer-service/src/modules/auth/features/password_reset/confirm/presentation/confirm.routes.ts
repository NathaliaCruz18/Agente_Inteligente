import { Router } from 'express';
import { confirmController } from './confirm.controller';

export const router = Router();

router.post('/confirm', confirmController);

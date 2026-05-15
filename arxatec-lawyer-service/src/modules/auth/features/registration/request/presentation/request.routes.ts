import { Router } from 'express';
import { requestController } from './request.controller';

export const router = Router();

router.post('/request', requestController);

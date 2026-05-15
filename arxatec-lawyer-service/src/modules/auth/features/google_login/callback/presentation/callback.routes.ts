import { Router } from 'express';
import { callbackController } from './callback.controller';

export const router = Router();

router.get('/callback', callbackController);

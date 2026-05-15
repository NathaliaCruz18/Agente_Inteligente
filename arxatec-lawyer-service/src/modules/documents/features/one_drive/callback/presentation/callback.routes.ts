import { Router } from 'express';
import { callbackController } from './callback.controller';

export const router = Router({ mergeParams: true });

router.get('/', callbackController);

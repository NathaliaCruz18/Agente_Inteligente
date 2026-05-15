import { Router } from 'express';
import { getPublicController } from './get_public.controller';

export const router = Router();

router.get('/public/:id', getPublicController);

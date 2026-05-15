import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { createController } from './create.controller';

export const router = Router();

router.post('/', authenticateTokenJwt, createController);

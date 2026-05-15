import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { createController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/', authenticateTokenJwt, createController);

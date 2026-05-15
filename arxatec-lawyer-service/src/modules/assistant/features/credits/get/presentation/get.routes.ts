import { Router } from 'express';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
} from '../../../../../../middlewares';
import { getCreditsController } from './get.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, getCreditsController);

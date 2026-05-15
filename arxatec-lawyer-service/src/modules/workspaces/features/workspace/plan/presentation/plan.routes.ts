import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getWithPlanController } from './plan.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, getWithPlanController);

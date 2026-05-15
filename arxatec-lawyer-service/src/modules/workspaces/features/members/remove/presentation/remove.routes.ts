import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { removeController } from './remove.controller';

export const router = Router({
  mergeParams: true,
});

router.delete('/', authenticateTokenJwt, validateWorkspaceAccess, removeController);

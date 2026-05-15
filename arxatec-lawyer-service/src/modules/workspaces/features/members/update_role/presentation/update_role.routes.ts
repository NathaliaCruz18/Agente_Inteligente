import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { updateRoleController } from './update_role.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/', authenticateTokenJwt, validateWorkspaceAccess, updateRoleController);

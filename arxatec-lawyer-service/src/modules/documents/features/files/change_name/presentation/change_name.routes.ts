import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { changeNameController } from './change_name.controller';

export const router = Router({
  mergeParams: true,
});

router.patch('/name/:id', authenticateTokenJwt, validateWorkspaceAccess, changeNameController);

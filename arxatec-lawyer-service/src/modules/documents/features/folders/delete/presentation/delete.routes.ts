import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteController } from './delete.controller';

export const router = Router({
  mergeParams: true,
});

router.delete('/:id', authenticateTokenJwt, validateWorkspaceAccess, deleteController);

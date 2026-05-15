import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteCustomFieldController } from './delete.controller';

export const router = Router({
  mergeParams: true,
});

router.delete(
  '/:id/custom-fields/:field_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteCustomFieldController,
);

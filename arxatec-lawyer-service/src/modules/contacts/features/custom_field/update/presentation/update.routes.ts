import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { updateCustomFieldController } from './update.controller';

export const router = Router({
  mergeParams: true,
});

router.put(
  '/:id/custom-fields/:field_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  updateCustomFieldController,
);

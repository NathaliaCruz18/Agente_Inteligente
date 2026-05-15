import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListCustomFieldsController } from './get_list.controller';

export const router = Router({
  mergeParams: true,
});

router.get(
  '/:id/custom-fields',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  getListCustomFieldsController,
);

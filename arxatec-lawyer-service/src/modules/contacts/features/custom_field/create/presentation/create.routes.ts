import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { createCustomFieldController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/:id/custom-fields', authenticateTokenJwt, validateWorkspaceAccess, createCustomFieldController);

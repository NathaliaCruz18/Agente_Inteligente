import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { updateController } from './update.controller';

export const router = Router({ mergeParams: true });

router.patch(
  '/:case_id/:entity_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  updateController,
);

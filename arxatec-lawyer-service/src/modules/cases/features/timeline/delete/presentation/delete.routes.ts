import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteController } from './delete.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/:case_id/:case_timeline_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteController,
);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteDraftController } from './delete_draft.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/draft/:id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteDraftController,
);

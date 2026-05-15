import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteIncomeFileController } from './delete.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/:income_id/attachments/:file_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteIncomeFileController,
);

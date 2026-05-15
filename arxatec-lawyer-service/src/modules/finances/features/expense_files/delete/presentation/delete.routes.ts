import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteExpenseFileController } from './delete.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/:expense_id/attachments/:file_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteExpenseFileController,
);

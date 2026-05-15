import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { deleteAttachmentController } from './delete.controller';

export const router = Router({ mergeParams: true });

router.delete(
  '/:task_id/attachments/:file_id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  deleteAttachmentController,
);

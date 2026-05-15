import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { updateDocumentBlockController } from './update.controller';

export const updateDocumentBlockRouter = Router({ mergeParams: true });

updateDocumentBlockRouter.put(
  '/:document_id/blocks/:block_id',
  authenticateTokenJwt,
  updateDocumentBlockController,
);

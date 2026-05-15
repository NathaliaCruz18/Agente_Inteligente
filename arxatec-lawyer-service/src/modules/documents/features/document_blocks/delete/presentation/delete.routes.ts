import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { deleteDocumentBlockController } from './delete.controller';

export const deleteDocumentBlockRouter = Router({ mergeParams: true });

deleteDocumentBlockRouter.delete(
  '/:document_id/blocks/:block_id',
  authenticateTokenJwt,
  deleteDocumentBlockController,
);

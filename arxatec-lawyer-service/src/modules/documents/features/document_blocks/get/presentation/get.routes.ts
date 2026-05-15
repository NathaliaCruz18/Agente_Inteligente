import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { getDocumentBlocksController } from './get.controller';

export const getDocumentBlocksRouter = Router({ mergeParams: true });

getDocumentBlocksRouter.get('/:document_id', authenticateTokenJwt, getDocumentBlocksController);
getDocumentBlocksRouter.get(
  '/:document_id/blocks',
  authenticateTokenJwt,
  getDocumentBlocksController,
);

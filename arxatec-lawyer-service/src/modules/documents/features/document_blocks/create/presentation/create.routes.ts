import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { createDocumentBlockController } from './create.controller';

export const createDocumentBlockRouter = Router({ mergeParams: true });

createDocumentBlockRouter.post(
  '/:document_id/blocks',
  authenticateTokenJwt,
  createDocumentBlockController,
);

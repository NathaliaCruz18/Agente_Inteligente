import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { initialCreateDocumentController } from './initial_create.controller';

export const initialCreateDocumentRouter = Router({ mergeParams: true });

initialCreateDocumentRouter.post('/', authenticateTokenJwt, initialCreateDocumentController);

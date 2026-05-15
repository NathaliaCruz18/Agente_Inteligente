import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../middlewares';
import { deleteController } from './delete.controller';

export const router = Router();

router.delete('/:id', authenticateTokenJwt, deleteController);

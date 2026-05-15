import { Router } from 'express';
import { deleteMessageController } from './delete.controller';
import { authenticateTokenJwt } from '../../../../../../middlewares';

export const router = Router();

router.delete('/:message_id', authenticateTokenJwt, deleteMessageController);

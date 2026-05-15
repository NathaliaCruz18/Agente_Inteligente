import { Router } from 'express';
import { updateMessageController } from './update.controller';
import { authenticateTokenJwt } from '../../../../../../middlewares';

export const router = Router();

router.patch('/:message_id', authenticateTokenJwt, updateMessageController);

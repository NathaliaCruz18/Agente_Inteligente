import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { updateController } from './update.controller';

export const router = Router({ mergeParams: true });

router.patch('/:id', authenticateTokenJwt, updateController);

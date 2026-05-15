import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { getAllProfileController } from './get_all.controller';

export const router = Router();

router.get('/all', authenticateTokenJwt, getAllProfileController);

import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { updatePreferencesController } from './update.controller';

export const router = Router();

router.patch('/', authenticateTokenJwt, updatePreferencesController);

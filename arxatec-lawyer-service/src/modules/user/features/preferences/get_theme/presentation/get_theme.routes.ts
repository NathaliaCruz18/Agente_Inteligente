import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares/authenticate_token_jwt';
import { getThemeController } from './get_theme.controller';

export const router = Router();

router.get('/theme', authenticateTokenJwt, getThemeController);

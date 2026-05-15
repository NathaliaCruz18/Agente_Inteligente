import { Router } from 'express';
import { authenticateTokenCookie } from '../../../../../../middlewares/authenticate_token_cookie';
import { meController } from './me.controller';

export const router = Router();

router.get('/me', authenticateTokenCookie, meController);

import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { changePasswordController } from './change_password.controller';

export const router = Router();

router.post('/change-password', authenticateTokenJwt, changePasswordController);

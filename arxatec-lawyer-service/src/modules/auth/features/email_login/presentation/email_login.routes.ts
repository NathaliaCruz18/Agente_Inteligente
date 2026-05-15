import { Router } from 'express';
import { emailLoginController } from './email_login.controller';

export const router = Router();

router.post('/', emailLoginController);

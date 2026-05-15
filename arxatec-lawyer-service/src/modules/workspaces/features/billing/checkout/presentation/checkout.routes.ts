import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { checkoutController } from './checkout.controller';

export const router = Router({ mergeParams: true });

router.post('/checkout', authenticateTokenJwt, validateWorkspaceAccess, checkoutController);

import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { connectController } from './connect.controller';

export const router = Router({ mergeParams: true });

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, connectController);

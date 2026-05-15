import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListGoogleDriveAccountsController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, getListGoogleDriveAccountsController);

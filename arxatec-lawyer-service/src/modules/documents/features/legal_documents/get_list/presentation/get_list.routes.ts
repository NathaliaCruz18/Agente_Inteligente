import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getListController } from './get_list.controller';

export const router = Router({
    mergeParams: true,
});

router.get('/', authenticateTokenJwt, validateWorkspaceAccess, getListController);
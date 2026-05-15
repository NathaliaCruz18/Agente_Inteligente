import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { getListController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/', authenticateTokenJwt, getListController);

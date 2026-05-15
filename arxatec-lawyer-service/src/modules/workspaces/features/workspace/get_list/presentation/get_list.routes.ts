import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { getListController } from './get_list.controller';

export const router = Router();

router.get('/', authenticateTokenJwt, getListController);

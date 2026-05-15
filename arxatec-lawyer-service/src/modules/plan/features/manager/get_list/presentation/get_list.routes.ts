import { Router } from 'express';
import { getListController } from './get_list.controller';

export const router = Router({ mergeParams: true });

router.get('/', getListController);

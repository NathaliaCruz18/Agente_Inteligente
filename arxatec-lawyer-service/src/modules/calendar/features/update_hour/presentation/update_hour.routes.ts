import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../middlewares';
import { updateHourController } from './update_hour.controller';

export const router = Router({
  mergeParams: true,
});

router.patch(
  '/update-hour/:id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  updateHourController,
);

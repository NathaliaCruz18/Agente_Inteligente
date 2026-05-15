import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import {
  startTimerController,
  stopTimerController,
  createManualLogController,
} from './create.controller';

export const createTaskTimeLogRouter = Router({
  mergeParams: true,
});

createTaskTimeLogRouter.post(
  '/:task_id/time-logs/start',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  startTimerController,
);

createTaskTimeLogRouter.post(
  '/:task_id/time-logs/stop',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  stopTimerController,
);

createTaskTimeLogRouter.post(
  '/:task_id/time-logs/manual',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  createManualLogController,
);

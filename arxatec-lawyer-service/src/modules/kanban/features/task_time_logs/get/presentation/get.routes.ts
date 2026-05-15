import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getTimeLogsController, getActiveLogController } from './get.controller';

export const getTaskTimeLogsRouter = Router({
  mergeParams: true,
});

getTaskTimeLogsRouter.get(
  '/:task_id/time-logs',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  getTimeLogsController,
);

getTaskTimeLogsRouter.get('/time-logs/active', authenticateTokenJwt, getActiveLogController);

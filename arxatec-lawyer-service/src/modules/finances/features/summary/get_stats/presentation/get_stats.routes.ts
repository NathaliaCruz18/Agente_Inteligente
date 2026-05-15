import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getStatsController } from './get_stats.controller';

export const router = Router({
  mergeParams: true,
});

router.get('/stats', authenticateTokenJwt, validateWorkspaceAccess, getStatsController);

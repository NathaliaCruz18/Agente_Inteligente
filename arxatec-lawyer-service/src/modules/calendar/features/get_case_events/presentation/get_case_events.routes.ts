import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../middlewares';
import { getCaseEventsController } from './get_case_events.controller';

export const router = Router({
  mergeParams: true,
});
router.get('/cases/:id', authenticateTokenJwt, validateWorkspaceAccess, getCaseEventsController);

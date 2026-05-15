import { Router } from 'express';
import { authenticateAssistantInternal } from '../../../../../../middlewares';
import { detectSyncTimelineController } from './detect_sync.controller';

export const router = Router({ mergeParams: true });

router.post('/:case_id/detect-sync', authenticateAssistantInternal, detectSyncTimelineController);

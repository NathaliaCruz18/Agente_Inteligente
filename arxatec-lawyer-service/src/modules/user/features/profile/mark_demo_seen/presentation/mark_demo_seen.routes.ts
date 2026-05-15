import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { markDemoSeenController } from './mark_demo_seen.controller';

export const router = Router();

router.patch('/demo-seen', authenticateTokenJwt, markDemoSeenController);

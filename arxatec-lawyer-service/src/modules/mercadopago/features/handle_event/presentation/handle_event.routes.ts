import { Router } from 'express';
import { handleEventController } from './handle_event.controller';

export const router = Router({ mergeParams: true });

router.post('/handle-event', handleEventController);

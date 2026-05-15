import { Router } from 'express';
import express from 'express';
import { handleEventController } from './handle_event.controller';

export const router = Router({ mergeParams: true });

router.post('/handle-event', express.raw({ type: 'application/json' }), handleEventController);

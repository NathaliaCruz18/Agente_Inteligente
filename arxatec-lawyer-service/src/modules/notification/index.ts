import { Router } from 'express';
import {
  getNotificationRouter,
  createNotificationRouter,
  deleteNotificationRouter,
} from './features';

export const notificationRouter = Router();

notificationRouter.use('/notifications', getNotificationRouter);
notificationRouter.use('/notifications', createNotificationRouter);
notificationRouter.use('/notifications', deleteNotificationRouter);

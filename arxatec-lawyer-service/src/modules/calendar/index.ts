import { Router } from 'express';
import {
  createEventRouter,
  getEventListRouter,
  getEventRouter,
  getCaseEventsRouter,
  updateEventRouter,
  updateHourEventRouter,
  deleteEventRouter,
} from './features';

export const calendarRouter = Router();

calendarRouter.use('/:workspace_id/calendar/events', createEventRouter);
calendarRouter.use('/:workspace_id/calendar/events', getEventListRouter);
calendarRouter.use('/:workspace_id/calendar/events', getEventRouter);
calendarRouter.use('/:workspace_id/calendar/events', updateEventRouter);
calendarRouter.use('/:workspace_id/calendar/events', updateHourEventRouter);
calendarRouter.use('/:workspace_id/calendar/events', deleteEventRouter);
calendarRouter.use('/:workspace_id/calendar/events', getCaseEventsRouter);

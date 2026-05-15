import { Router } from 'express';
import { stripeHandleEventRouter } from './features';

export const stripeRouter = Router();

stripeRouter.use('/stripe', stripeHandleEventRouter);

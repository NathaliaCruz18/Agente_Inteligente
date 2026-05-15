import { Router } from 'express';
import {
  createPlanRouter,
  deletePlanRouter,
  getListPlanRouter,
  getPlanRouter,
  updatePlanRouter,
} from './features/manager';
import {
  createPriceRouter,
  deletePriceRouter,
  getListPriceRouter,
  getPriceRouter,
  updatePriceRouter,
} from './features/price';

export const planRouter = Router();

// Manager
planRouter.use('/plans/manage', createPlanRouter);
planRouter.use('/plans/manage', deletePlanRouter);
planRouter.use('/plans/manage', getListPlanRouter);
planRouter.use('/plans/manage', getPlanRouter);
planRouter.use('/plans/manage', updatePlanRouter);

// Price
planRouter.use('/plans/price', createPriceRouter);
planRouter.use('/plans/price', deletePriceRouter);
planRouter.use('/plans/price', getPriceRouter);
planRouter.use('/plans/price', getListPriceRouter);
planRouter.use('/plans/price', updatePriceRouter);

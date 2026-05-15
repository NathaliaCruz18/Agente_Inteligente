import { Router } from 'express';
import { mpHandleEventRouter } from './features';

export const mercadopagoRouter = Router();

mercadopagoRouter.use('/mercadopago', mpHandleEventRouter);

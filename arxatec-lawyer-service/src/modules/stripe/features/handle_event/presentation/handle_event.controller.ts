import type { Request, Response } from 'express';
import { AppError, buildHttpResponse } from '../../../../../utils';
import { HttpStatusCodes } from '../../../../../constants';
import { constructStripeEvent } from '../../../../../infrastructure';
import { handleEventService } from './handle_event.service';

export async function handleEventController(req: Request, res: Response): Promise<Response> {
  let event;

  try {
    event = constructStripeEvent(req);
  } catch {
    throw new AppError('Firma de webhook inválida.', HttpStatusCodes.BAD_REQUEST.code);
  }

  await handleEventService(event);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(buildHttpResponse(HttpStatusCodes.OK.code, 'Stripe webhook recibido.', req.path));
}

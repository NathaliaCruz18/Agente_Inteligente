import type { Request, Response } from 'express';
import { AppError, buildHttpResponse } from '../../../../../utils';
import { HttpStatusCodes } from '../../../../../constants';
import { validateMPWebhookSignature } from '../../../../../infrastructure';
import { handleEventService } from './handle_event.service';
import type { MercadoPagoWebhookBody } from '../domain/handle_event.types';

export async function handleEventController(req: Request, res: Response): Promise<Response> {
  const queryType = typeof req.query.type === 'string' ? req.query.type : undefined;
  const queryTopic = typeof req.query.topic === 'string' ? req.query.topic : undefined;
  const body = req.body as MercadoPagoWebhookBody;

  // 1. Ignorar TODAS las notificaciones IPN (Legacy)
  // Cualquier petición que use 'topic' en lugar de 'type' es un IPN y no trae firma.
  // Devolvemos 200 OK para que Mercado Pago deje de intentar enviarlas.
  if (queryTopic || body.topic) {
    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          `Notificación IPN (${queryTopic || body.topic}) ignorada. Se usa Webhook.`,
          req.path,
        ),
      );
  }

  // 2. Filtrar los Webhooks que no son 'payment'
  const eventKind = body.type ?? queryType;

  if (eventKind !== 'payment') {
    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          `Evento de MercadoPago (${eventKind}) ignorado.`,
          req.path,
        ),
      );
  }

  // 3. Validar y procesar el Webhook de pago
  let event: MercadoPagoWebhookBody;

  try {
    event = validateMPWebhookSignature(req);
  } catch (err) {
    throw new AppError('Firma de webhook inválida.', HttpStatusCodes.BAD_REQUEST.code);
  }

  await handleEventService(event);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(buildHttpResponse(HttpStatusCodes.OK.code, 'MercadoPago webhook recibido.', req.path));
}

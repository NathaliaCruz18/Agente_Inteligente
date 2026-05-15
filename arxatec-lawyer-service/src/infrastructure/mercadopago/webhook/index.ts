import crypto from 'node:crypto';
import type { Request } from 'express';
import { MP_WEBHOOK_SECRET } from '../../../config';
import { MP_MESSAGES } from '../../../constants';
import type { MercadoPagoWebhookBody } from '../../../modules/mercadopago/features/handle_event/domain/handle_event.types';

function parseXSignature(signature: string): { ts?: string; v1?: string } {
  const parts = signature.split(',');
  let ts: string | undefined;
  let v1: string | undefined;

  for (const part of parts) {
    const [rawKey, rawValue] = part.split('=');
    const key = rawKey?.trim();
    const value = rawValue?.trim();

    if (!key || !value) continue;
    if (key === 'ts') ts = value;
    if (key === 'v1') v1 = value;
  }

  return { ts, v1 };
}

export function validateMPWebhookSignature(req: Request): MercadoPagoWebhookBody {
  if (!MP_WEBHOOK_SECRET) {
    throw new Error(MP_MESSAGES.WEBHOOK_SECRET_NOT_CONFIGURED_ERROR);
  }

  const xSignatureHeader = req.headers['x-signature'];
  const xRequestIdHeader = req.headers['x-request-id'];

  const xSignature = Array.isArray(xSignatureHeader) ? xSignatureHeader[0] : xSignatureHeader;
  const xRequestId = Array.isArray(xRequestIdHeader) ? xRequestIdHeader[0] : xRequestIdHeader;

  if (!xSignature || !xRequestId) {
    throw new Error(MP_MESSAGES.INVALID_WEBHOOK_SIGNATURE_ERROR);
  }

  const body = req.body as MercadoPagoWebhookBody;

  const dataId =
    body.data?.id ??
    (req.query['data.id'] as string | undefined) ??
    (req.query['id'] as string | undefined);

  if (!dataId) {
    throw new Error(MP_MESSAGES.INVALID_WEBHOOK_BODY_ERROR);
  }

  const { ts, v1 } = parseXSignature(xSignature);

  if (!ts || !v1) {
    throw new Error(MP_MESSAGES.INVALID_WEBHOOK_SIGNATURE_ERROR);
  }

  const manifest = `id:${String(dataId).toLowerCase()};request-id:${xRequestId};ts:${ts};`;

  const generated = crypto
    .createHmac('sha256', MP_WEBHOOK_SECRET)
    .update(manifest)
    .digest('hex');

  if (generated !== v1) {
    throw new Error(MP_MESSAGES.INVALID_WEBHOOK_SIGNATURE_ERROR);
  }

  return body;
}
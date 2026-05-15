export const STRIPE_MESSAGES = {
  SECRET_KEY_NOT_CONFIGURED_ERROR: 'STRIPE_SECRET_KEY no está configurado.',
  WEBHOOK_SECRET_NOT_CONFIGURED_ERROR: 'STRIPE_WEBHOOK_SECRET no está configurado.',
  INVALID_WEBHOOK_SIGNATURE_ERROR: 'Firma de webhook inválida.',
  INVALID_WEBHOOK_BODY_ERROR: 'Body inválido para webhook (se requiere raw body).',
} as const;

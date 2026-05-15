export const BILLING_MESSAGES = {
  CHECKOUT_CREATED_SUCCESSFULLY: 'Checkout creado correctamente.',

  PLAN_PRICE_NOT_FOUND_ERROR: 'Precio del plan no encontrado.',
  PLAN_NOT_ACTIVE_ERROR: 'El plan está inactivo.',
  PLAN_PRICE_NOT_STRIPE_ERROR: 'Este precio no pertenece a Stripe.',
  STRIPE_PRICE_ID_REQUIRED_ERROR: 'provider_price_id requerido para Stripe.',
  FRONTEND_URL_NOT_CONFIGURED_ERROR: 'FRONTEND_CLIENT_URL o FRONTEND_URL no configurado.',
  CHECKOUT_URL_NOT_AVAILABLE_ERROR: 'Stripe no retornó checkout URL.',
  MP_CHECKOUT_URL_NOT_AVAILABLE_ERROR: 'MercadoPago no retornó checkout URL.',
  MP_PREFERENCE_ERROR: 'Error al crear la preferencia en MercadoPago.',
  INVALID_PAYMENT_PROVIDER_ERROR: 'Proveedor de pago inválido.',
  ALREADY_SUBSCRIBED_TO_PLAN_ERROR:
    'Ya tienes este plan activo.',
  DOWNGRADE_NOT_ALLOWED_ERROR:
    'No puedes cambiar a un plan inferior mientras tu plan actual esté activo.',
} as const;
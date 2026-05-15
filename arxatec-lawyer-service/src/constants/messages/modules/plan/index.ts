export const PLANS_MESSAGES = {
  CREATED_SUCCESSFULLY: 'Plan creado correctamente.',
  PLAN_CODE_ALREADY_EXISTS_ERROR: 'Ya existe un plan con ese código.',
  PLAN_NOT_FOUND_ERROR: 'Plan no encontrado.',
  FETCHED_SUCCESSFULLY: 'Plan obtenido correctamente.',
  UPDATED_SUCCESSFULLY: 'Plan actualizado correctamente.',
  DELETED_SUCCESSFULLY: 'Plan eliminado correctamente.',
  PLAN_HAS_SUBSCRIPTIONS_ERROR:
    'No se puede eliminar el plan porque tiene suscripciones asociadas.',
  ACTIVE_UPDATED_SUCCESSFULLY: 'Estado del plan actualizado correctamente.',
  LISTED_SUCCESSFULLY: 'Planes listados correctamente.',

  PRICE_CREATED_SUCCESSFULLY: 'Precio del plan creado correctamente.',
  PRICE_LISTED_SUCCESSFULLY: 'Precios del plan listados correctamente.',
  PROVIDER_PRICE_ALREADY_EXISTS_ERROR: 'Ya existe un precio con ese provider_price_id.',
  GET_SUCCESSFULLY: 'Plan obtenido correctamente.',
  PLAN_ID_INVALID_FORMAT_ERROR: 'El plan_id tiene un formato inválido.',
  PRICE_UPDATED_SUCCESSFULLY: 'Precio del plan actualizado correctamente.',
  PLAN_PRICE_NOT_FOUND_ERROR: 'Precio del plan no encontrado.',
  PRICE_DELETED_SUCCESSFULLY: 'Precio del plan eliminado correctamente.',
  PLAN_PRICE_HAS_SUBSCRIPTIONS_ERROR:
    'No se puede eliminar el precio porque está usado por suscripciones.',
  SET_ACTIVE_SUCCESSFULLY: 'Estado del plan actualizado correctamente.',
  GET_LIST_SUCCESSFULLY: 'Planes obtenidos correctamente.',
  PRICE_FETCHED_SUCCESSFULLY: 'Precio del plan obtenido correctamente.',
} as const;

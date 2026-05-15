export const VALIDATE_WORKSPACE_ACCESS_MESSAGES = {
  WORKSPACE_ID_REQUIRED_ERROR: 'El ID del workspace es requerido',
  WORKSPACE_ID_INVALID_FORMAT_ERROR: 'El ID del workspace no tiene un formato válido',
  WORKSPACE_NOT_FOUND_ERROR: 'El workspace no existe',
  WORKSPACE_ACCESS_DENIED_ERROR: 'No tienes acceso a este workspace',
  USER_NOT_AUTHENTICATED_ERROR: 'Usuario no autenticado',
  INTERNAL_SERVER_ERROR: 'Error al validar el acceso al workspace',
} as const;

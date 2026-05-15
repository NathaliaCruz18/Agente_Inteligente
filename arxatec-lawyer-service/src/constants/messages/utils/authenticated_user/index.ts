export const AUTHENTICATED_USER_MESSAGES = {
  INVALID_TOKEN_ERROR: 'Token de autenticación no válido o no proporcionado',
  INVALID_USER_ID_ERROR: 'Identificador de usuario inválido',
  INVALID_USER_TYPE_ERROR: 'Tipo de usuario no permitido',
  MISSING_EMAIL_ERROR: 'Email no proporcionado',
  MISSING_USER_TYPE_ERROR: 'Tipo de usuario no proporcionado',
  CLIENT_OR_LAWYER_REQUIRED_ERROR: 'Solo clientes o abogados pueden realizar esta operación',
  LAWYER_REQUIRED_ERROR: 'Solo abogados pueden realizar esta operación',
  CLIENT_REQUIRED_ERROR: 'Solo clientes pueden realizar esta operación',
} as const;

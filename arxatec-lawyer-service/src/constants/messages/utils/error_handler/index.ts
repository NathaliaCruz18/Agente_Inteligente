export const ERROR_HANDLER_MESSAGES = {
  VALIDATION_ERROR: 'Sucedio una validación en los datos, por favor verifique los datos.',
  DATABASE_ERROR:
    'Sucedio un error en la base de datos, contacta al administrador para mas detalles.',
  INTERNAL_SERVER_ERROR: 'Error interno del servidor',
  PRISMA_VALIDATION_ERROR: 'Error de validación en la base de datos',
  PRISMA_REQUEST_ERROR: 'Error en la solicitud a la base de datos',
} as const;

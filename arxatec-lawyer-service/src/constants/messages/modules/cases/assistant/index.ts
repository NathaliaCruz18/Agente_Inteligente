export const CASES_ASSISTANT_MESSAGES = {
  ASSISTANT_ERROR_UPDATING_TEMPORAL_WEIGHTS: 'Error al actualizar los pesos temporales',
  ASSISTANT_CREATED_SUCCESSFULLY: 'El asistente respondió correctamente',
  ASSISTANT_CONTENT_REQUIRED_ERROR: 'El contenido del asistente es obligatorio',
  ASSISTANT_CONTENT_MIN_LENGTH_ERROR:
    'El contenido del asistente debe tener al menos 10 caracteres',
  ASSISTANT_CONTENT_MAX_LENGTH_ERROR:
    'El contenido del asistente debe tener menos de 2000 caracteres',
  ASSISTANT_CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso debe tener formato UUID',

  ASSISTANT_GET_LIST_SUCCESSFULLY: 'Lista de mensajes del asistente obtenida correctamente',
  ASSISTANT_GET_LIST_NOT_FOUND: 'No se encontraron mensajes del asistente',
  ASSISTANT_NO_RESPONSE_GENERATED: 'No se pudo generar la respuesta',
  ASSISTANT_FILE_PROCESSING_FAILED: 'El procesamiento del archivo falló.',
  ASSISTANT_CLIENT_OR_LAWYER_NOT_FOUND: 'Cliente o abogado no encontrado',
} as const;

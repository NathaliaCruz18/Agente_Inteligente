export const CASES_MANAGE_MESSAGES = {
  // FORM
  TITLE_REQUIRED_ERROR: 'El título es obligatorio',
  TITLE_INVALID_TYPE_ERROR: 'El título debe ser un texto',
  TITLE_MIN_LENGTH_ERROR: 'El título debe tener al menos 5 caracteres',
  TITLE_MAX_LENGTH_ERROR: 'El título debe tener menos de 120 caracteres',
  DESCRIPTION_REQUIRED_ERROR: 'La descripción es obligatoria',
  DESCRIPTION_INVALID_TYPE_ERROR: 'La descripción debe ser un texto',
  DESCRIPTION_MIN_LENGTH_ERROR: 'La descripción debe tener al menos 20 caracteres',
  DESCRIPTION_MAX_LENGTH_ERROR: 'La descripción debe tener menos de 2000 caracteres',
  CATEGORY_REQUIRED_ERROR: 'La categoría es obligatoria',
  CATEGORY_INVALID_ERROR: 'La categoría seleccionada no es válida',
  URGENCY_INVALID_ERROR: 'El nivel de urgencia seleccionado no es válido',
  STATUS_INVALID_ERROR: 'El estado del caso seleccionado no es válido',
  REFERENCE_CODE_INVALID_TYPE_ERROR: 'El código de referencia debe ser un texto',
  REFERENCE_CODE_MAX_LENGTH_ERROR: 'El código de referencia no puede tener más de 50 caracteres',
  REFERENCE_CODE_PATH_FORMAT_ERROR:
    'Solo letras, números y los símbolos . _ - ~ (sin espacios). Válido para usar en la URL.',
  CONTACT_ID_INVALID_TYPE_ERROR: 'El ID del cliente externo debe ser un texto',
  CONTACT_ID_INVALID_FORMAT_ERROR: 'El ID del cliente externo debe tener formato UUID válido',
  CLIENT_ID_INVALID_TYPE_ERROR: 'El ID del cliente debe ser un texto',
  CLIENT_ID_INVALID_FORMAT_ERROR: 'El ID del cliente debe tener formato UUID válido',
  NOTE_MAX_LENGTH_ERROR: 'La nota no puede tener más de 255 caracteres',
  CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso debe tener formato UUID válido',
  CASE_ID_INVALID_TYPE_ERROR: 'El ID del caso debe ser un texto',
  CASE_ID_REQUIRED_ERROR: 'El ID del caso es obligatorio',
  // SHARED ERRORS
  CONTACT_NOT_FOUND: 'El cliente externo no existe',
  CLIENT_NOT_FOUND: 'El cliente no existe',
  NO_PERMISSIONS_TO_DELETE_CASE: 'No tienes permisos para eliminar este caso.',
  NO_PERMISSIONS_TO_DELETE_CASE_TAKEN_BY_LAWYER:
    'No puedes eliminar un caso que ya ha sido tomado por un abogado.',
  NO_PERMISSIONS_TO_ARCHIVE_CASE: 'No tienes permisos para archivar este caso.',
  NO_PERMISSIONS_TO_UPDATE: 'No tienes permisos para actualizar este caso.',

  // SUCCESS MESSAGES
  CASE_CREATED_SUCCESSFULLY: 'Caso creado correctamente',
  CASE_DELETED_SUCCESSFULLY: 'Caso eliminado correctamente.',
  CASE_ARCHIVED_SUCCESSFULLY: 'Caso archivado correctamente.',
  CASE_LIST_SUCCESSFULLY: 'Lista de casos obtenida correctamente.',
  CASE_GET_SUCCESSFULLY: 'Caso obtenido correctamente.',
  CASE_UPDATED_SUCCESSFULLY: 'Caso actualizado correctamente.',

  // CONSTANTS
  LAWYER_NO_ASSIGNED_ERROR: 'Abogado no asignado',
  CLIENT_NO_ASSIGNED_ERROR: 'Cliente no asignado',
} as const;

export const CASES_ATTACHMENTS_MESSAGES = {
  // FORM
  CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso debe tener formato UUID',
  ATTACHMENT_ID_INVALID_FORMAT_ERROR: 'El ID del adjunto debe tener formato UUID',
  CATEGORY_REQUIRED_ERROR: 'La categoría es obligatoria',
  CATEGORY_INVALID_ERROR: 'La categoría seleccionada no es válida',
  LABEL_REQUIRED_ERROR: 'La etiqueta es obligatoria',
  LABEL_INVALID_ERROR: 'La etiqueta seleccionada no es válida',
  LABEL_MAX_LENGTH_ERROR: 'La etiqueta no puede tener más de 100 caracteres',
  DESCRIPTION_MAX_LENGTH_ERROR: 'La descripción no puede tener más de 255 caracteres',
  FILE_REQUIRED_ERROR: 'El archivo es obligatorio',
  FILE_INVALID_ERROR: 'El archivo seleccionado no es válido',
  ATTACHMENT_NOT_FOUND: 'El adjunto no existe o ya fue eliminado.',

  // SUCCESS MESSAGES
  ATTACHMENTS_LISTED_SUCCESSFULLY: 'Adjuntos listados correctamente',
  ATTACHMENT_UPLOADED_SUCCESSFULLY: 'Adjunto subido correctamente',
  ATTACHMENT_DELETED_SUCCESSFULLY: 'Adjunto eliminado correctamente',

  // SHARED ERRORS
  NO_PERMISSIONS_TO_UPLOAD_ATTACHMENT: 'No tienes permisos para subir un adjunto a este caso.',
  NO_PERMISSIONS_TO_DELETE_ATTACHMENT: 'No tienes permisos para eliminar este adjunto.',
} as const;

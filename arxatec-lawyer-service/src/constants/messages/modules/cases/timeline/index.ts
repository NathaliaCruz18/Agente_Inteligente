export const CASE_TIMELINE_MESSAGES = {
  // Validation (ids)
  CASE_ID_INVALID_FORMAT: 'case_id inválido: debe ser un UUID válido.',
  FILE_ID_INVALID_FORMAT: 'file_id inválido: debe ser un UUID válido.',
  TIMELINE_ID_INVALID_FORMAT: 'case_timeline_id inválido: debe ser un UUID válido.',

  // Not found
  CASE_NOT_FOUND: 'Caso no encontrado.',
  TIMELINE_NOT_FOUND: 'Evento no encontrado.',

  // Success
  CASE_TIMELINE_LIST_SUCCESSFULLY: 'Timeline listado correctamente.',
  CASE_TIMELINE_GET_SUCCESSFULLY: 'Evento obtenido correctamente.',
  CASE_TIMELINE_CREATED_SUCCESSFULLY: 'Evento creado correctamente.',
  CASE_TIMELINE_UPDATED_SUCCESSFULLY: 'Evento actualizado correctamente.',
  CASE_TIMELINE_DELETED_SUCCESSFULLY: 'Evento eliminado correctamente.',
  // Sync / internal
  TIMELINE_SYNC_OK: 'Timeline sincronizado correctamente.',
  TIMELINE_SYNC_EMPTY: 'No se recibieron eventos para sincronizar.',
  TITLE_REQUIRED_ERROR: 'El título es requerido.',
  TITLE_MAX_LENGTH_ERROR: 'El título es muy largo.',
  DESCRIPTION_REQUIRED_ERROR: 'La descripción es requerida.',
  EVIDENCE_MAX_LENGTH_ERROR: 'La evidencia es muy larga.',
  DATE_ISO_INVALID_FORMAT: 'date_iso inválido: formato esperado YYYY-MM-DD.',
 TIMELINE_UPDATE_EMPTY_ERROR: 'No hay campos para actualizar.',
  // Conflict (reusar el mismo que en create)
  TIMELINE_ALREADY_EXISTS: 'Ya existe un evento con los mismos datos en este caso.',
  // Conflict
  
} as const;

export const CASE_ENTITY_MESSAGES = {
  // success
  CASE_ENTITY_LIST_SUCCESSFULLY: 'Lista obtenida',
  CASE_ENTITY_GET_SUCCESSFULLY: 'Entidad obtenida',
  CASE_ENTITY_CREATED_SUCCESSFULLY: 'Entidad creada correctamente',
  CASE_ENTITY_UPDATED_SUCCESSFULLY: 'Entidad actualizada correctamente',
  CASE_ENTITY_DELETED_SUCCESSFULLY: 'Entidad eliminada',

  // validation (ids)
  CASE_ID_INVALID_FORMAT: 'case_id inválido',
  CASE_ENTITY_ID_INVALID_FORMAT: 'case_entity_id inválido',

  // validation (payload)
  UPDATE_PAYLOAD_EMPTY_ERROR: 'Debe enviar al menos un campo para actualizar',

  // validation (fields)
  ENTITY_NAME_REQUIRED_ERROR: 'El nombre es requerido',
  ENTITY_NAME_MIN_LENGTH_ERROR: 'El nombre debe tener al menos 2 caracteres',
  ENTITY_NAME_MAX_LENGTH_ERROR: 'El nombre no debe exceder 255 caracteres',

  ENTITY_DESCRIPTION_REQUIRED_ERROR: 'La descripción es requerida',
  ENTITY_DESCRIPTION_MAX_LENGTH_ERROR: 'La descripción no debe exceder 5000 caracteres',

  ENTITY_ALIAS_INVALID_ERROR: 'Alias inválido',
  ENTITY_ALIAS_MAX_ERROR: 'Demasiados alias (máximo 50)',

  ENTITY_ROLE_REQUIRED_ERROR: 'El rol es requerido',
  ENTITY_ROLE_MAX_LENGTH_ERROR: 'El rol no debe exceder 30 caracteres',

  // domain (not found / conflict)
  CASE_NOT_FOUND: 'Caso no encontrado en este workspace',
  CASE_ENTITY_NOT_FOUND: 'Entidad no encontrada',
  CASE_ENTITY_NAME_ALREADY_EXISTS: 'Ya existe una entidad con ese nombre en el caso',

  // assistant
  ASSISTANT_BAD_RESPONSE: 'El assistant respondió inválido',
  ASSISTANT_REQUEST_FAILED: 'Error llamando al assistant',

  ENTITY_ROLE_INVALID_ERROR: 'El rol de la entidad es inválido.',

  REFERENCES_INVALID_ERROR: 'El campo references debe ser una lista válida.',
  REFERENCES_MAX_ERROR: 'El campo references excede el máximo permitido de 200.',

  REFERENCE_FILE_ID_INVALID_FORMAT: 'El file_id de la referencia tiene un formato inválido.',
  REFERENCE_PAGE_INVALID_ERROR:
    'La página de la referencia debe ser un número entero mayor o igual a 1.',

  REFERENCE_FILE_NOT_FOUND:
    'Uno o más archivos referenciados no existen o no pertenecen al caso.',

  CASE_ENTITY_DETECT_SYNC_SUCCESSFULLY: 'Sincronización de entidades completada correctamente.',
  CASE_ENTITY_WORKSPACE_MISMATCH: 'El caso no pertenece al workspace indicado.',
  CASE_ENTITY_SYNC_FILE_NOT_FOUND: 'El archivo referenciado no existe o no pertenece al caso.',
  WORKSPACE_ID_INVALID_FORMAT: 'Formato inválido para workspace_id.',
  USER_ID_INVALID_FORMAT: 'Formato inválido para user_id.',
  FILE_ID_INVALID_FORMAT: 'Formato inválido para file_id.',
  ENTITIES_MAX_ERROR: 'Se excedió el máximo de entidades permitidas.',

} as const;

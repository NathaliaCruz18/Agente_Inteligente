export const KANBAN_TAGS_MESSAGES = {
    TAG_CREATED: 'Etiqueta creada correctamente.',
    TAG_UPDATED: 'Etiqueta actualizada correctamente.',
    TAG_DELETED: 'Etiqueta eliminada correctamente.',
    TAG_FOUND: 'Etiqueta obtenida correctamente.',
    TAGS_LISTED: 'Etiquetas obtenidas correctamente.',

    NAME_REQUIRED_ERROR: 'El nombre de la etiqueta es obligatorio.',
    NAME_INVALID_TYPE_ERROR: 'El nombre de la etiqueta debe ser un texto válido.',
    NAME_MIN_LENGTH_ERROR: 'El nombre debe tener al menos 2 caracteres.',
    NAME_MAX_LENGTH_ERROR: 'El nombre no puede exceder los 60 caracteres.',

    COLOR_INVALID_TYPE_ERROR: 'El color de la etiqueta debe ser un valor válido.',
    COLOR_INVALID_VALUE_ERROR: 'El color de la etiqueta no es válido.',

    TAG_ID_REQUIRED_ERROR: 'El ID de la etiqueta es obligatorio.',
    TAG_ID_INVALID_TYPE_ERROR: 'El ID de la etiqueta debe ser una cadena de texto.',
    TAG_ID_INVALID_FORMAT_ERROR: 'El ID de la etiqueta no tiene un formato válido (UUID requerido).',

    SPACE_ID_REQUIRED_ERROR: 'El ID del espacio es obligatorio.',
    SPACE_ID_INVALID_TYPE_ERROR: 'El ID del espacio debe ser una cadena de texto.',
    SPACE_ID_INVALID_FORMAT_ERROR: 'El ID del espacio no tiene un formato válido (UUID requerido).',

    TASK_ID_REQUIRED_ERROR: 'El ID de la tarea es obligatorio.',
    TASK_ID_INVALID_TYPE_ERROR: 'El ID de la tarea debe ser una cadena de texto.',
    TASK_ID_INVALID_FORMAT_ERROR: 'El ID de la tarea no tiene un formato válido (UUID requerido).',

    TAG_NOT_FOUND_ERROR: 'No se encontró la etiqueta solicitada.',
    TAG_ALREADY_EXISTS_ERROR: 'Ya existe una etiqueta con este nombre en el espacio.',

    SPACE_NOT_FOUND_ERROR: 'No se encontró el espacio solicitado.',
    TASK_NOT_FOUND_ERROR: 'No se encontró la tarea solicitada.',

    TAG_NOT_IN_SPACE_ERROR: 'La etiqueta no pertenece al espacio indicado.',
    TAG_LINK_ALREADY_EXISTS_ERROR: 'La etiqueta ya está asociada a la tarea.',
    TAG_LINK_NOT_FOUND_ERROR: 'La etiqueta no está asociada a la tarea.',

    TAG_CREATION_FAILED_ERROR: 'No se pudo crear la etiqueta, intenta nuevamente más tarde.',
    TAG_UPDATE_FAILED_ERROR: 'No se pudo actualizar la etiqueta, intenta nuevamente más tarde.',
    UPDATE_AT_LEAST_ONE_FIELD_ERROR: 'Debes enviar al menos un campo para actualizar (name o color).',
    TAG_DELETE_FAILED_ERROR: 'No se pudo eliminar la etiqueta, intenta nuevamente más tarde.',
};
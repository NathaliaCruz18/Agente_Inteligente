export const CONTACTS_MESSAGES = {
  // FORM ERRORS
  FULL_NAME_REQUIRED_ERROR: 'El nombre completo es obligatorio',
  FULL_NAME_MIN_LENGTH_ERROR: 'El nombre completo debe tener al menos 2 caracteres',
  FULL_NAME_MAX_LENGTH_ERROR: 'El nombre completo debe tener menos de 120 caracteres',
  PHONE_REQUIRED_ERROR: 'El teléfono es obligatorio',
  PHONE_MIN_LENGTH_ERROR: 'El teléfono debe tener al menos 7 dígitos',
  PHONE_MAX_LENGTH_ERROR: 'El teléfono debe tener menos de 15 dígitos',
  DNI_REQUIRED_ERROR: 'El DNI es obligatorio',
  DNI_LENGTH_ERROR: 'El DNI debe tener exactamente 8 dígitos',
  EMAIL_INVALID_FORMAT_ERROR: 'El formato del correo electrónico no es válido',

  // CUSTOM FIELDS (NEW)
  CUSTOM_FIELD_TITLE_REQUIRED_ERROR: 'El título del campo personalizado es obligatorio',
  CUSTOM_FIELD_TITLE_MAX_LENGTH_ERROR:
    'El título del campo personalizado no puede exceder 60 caracteres',
  CUSTOM_FIELD_DESCRIPTION_MAX_LENGTH_ERROR:
    'La descripción del campo personalizado no puede exceder 160 caracteres',
  CUSTOM_FIELD_VALUE_REQUIRED_ERROR: 'El valor del campo personalizado es obligatorio',
  CUSTOM_FIELD_VALUE_MAX_LENGTH_ERROR:
    'El valor del campo personalizado no puede exceder 500 caracteres',
  CUSTOM_FIELD_DUPLICATE_TITLE_ERROR:
    'Ya existe un campo personalizado con este título en el cliente.',

  // ERROR MESSAGES
  CONTACT_NOT_FOUND_ERROR: 'Cliente externo no encontrado',
  CONTACT_NOT_ARCHIVED: 'El cliente externo no está archivado',
  CONTACT_ID_INVALID_FORMAT_ERROR: 'El ID del cliente externo debe tener formato UUID válido',
  CUSTOM_FIELD_ID_INVALID_FORMAT_ERROR:
    'El ID del campo personalizado debe tener formato UUID válido',

  CUSTOM_FIELD_NOT_FOUND_ERROR: 'Campo personalizado no encontrado',

  // SUCCESS MESSAGES
  CONTACT_DRAFT_CREATED: 'Borrador de cliente externo creado exitosamente',
  CONTACT_DRAFT_DELETED_SUCCESSFULLY: 'Borrador de cliente externo eliminado',
  CONTACT_DRAFT_NOT_FOUND_OR_NOT_DRAFT:
    'El borrador no existe o ya no es un borrador en este espacio de trabajo',
  CONTACT_CREATED_SUCCESSFULLY: 'Cliente externo creado exitosamente',
  CONTACT_ARCHIVED_SUCCESSFULLY: 'Cliente externo archivado exitosamente',
  CONTACT_DELETED_SUCCESSFULLY: 'Cliente externo eliminado exitosamente',
  CONTACT_RESTORED_SUCCESSFULLY: 'Cliente externo restaurado exitosamente',
  CONTACT_UPDATED_SUCCESSFULLY: 'Cliente externo actualizado exitosamente',
  CONTACTS_LISTED_SUCCESSFULLY: 'Clientes externos listados exitosamente',
  CONTACT_FOUND: 'Cliente externo encontrado exitosamente',
  CUSTOM_FIELD_CREATED_SUCCESSFULLY: 'Campo personalizado creado exitosamente',
  CUSTOM_FIELD_UPDATED_SUCCESSFULLY: 'Campo personalizado actualizado exitosamente',
  CUSTOM_FIELD_DELETED_SUCCESSFULLY: 'Campo personalizado eliminado exitosamente',
  CUSTOM_FIELDS_LISTED_SUCCESSFULLY: 'Campos personalizados listados exitosamente',

  // CONTACT TAGS
  CONTACT_TAG_NAME_REQUIRED_ERROR: 'El nombre de la etiqueta es obligatorio',
  CONTACT_TAG_NAME_MAX_LENGTH_ERROR: 'El nombre de la etiqueta no puede exceder 60 caracteres',
  CONTACT_TAG_COLOR_MAX_LENGTH_ERROR: 'El color no puede exceder 32 caracteres',
  CONTACT_TAG_ID_INVALID_FORMAT_ERROR: 'El ID de la etiqueta debe tener formato UUID válido',
  CONTACT_TAG_NOT_FOUND_ERROR: 'Etiqueta no encontrada',
  CONTACT_TAG_DUPLICATE_NAME_ERROR: 'Ya existe una etiqueta con este nombre en el espacio de trabajo',
  CONTACT_TAGS_INVALID_IDS_ERROR: 'Una o más etiquetas no existen en este espacio de trabajo',
  CONTACT_TAGS_LISTED_SUCCESSFULLY: 'Etiquetas listadas exitosamente',
  CONTACT_TAG_CREATED_SUCCESSFULLY: 'Etiqueta creada exitosamente',
  CONTACT_TAG_UPDATED_SUCCESSFULLY: 'Etiqueta actualizada exitosamente',
  CONTACT_TAG_DELETED_SUCCESSFULLY: 'Etiqueta eliminada exitosamente',
} as const;

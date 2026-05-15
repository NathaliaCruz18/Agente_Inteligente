export const FINANCES_MESSAGES = {
  // FORM ERRORS
  AMOUNT_REQUIRED_ERROR: 'El monto es obligatorio',
  AMOUNT_MIN_ERROR: 'El monto debe ser mayor a 0',
  DESCRIPTION_REQUIRED_ERROR: 'La descripción es obligatoria',
  CATEGORY_REQUIRED_ERROR: 'La categoría es obligatoria',
  PAYMENT_METHOD_REQUIRED_ERROR: 'El método de pago es obligatorio',
  DATE_REQUIRED_ERROR: 'La fecha es obligatoria',
  CASE_ID_REQUIRED_ERROR: 'El ID del caso es obligatorio',
  CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso debe tener formato UUID válido',
  EXPENSE_ID_REQUIRED_ERROR: 'El ID del gasto es obligatorio',
  EXPENSE_ID_INVALID_FORMAT_ERROR: 'El ID del gasto debe tener formato UUID válido',
  INCOME_ID_REQUIRED_ERROR: 'El ID del ingreso es obligatorio',
  INCOME_ID_INVALID_FORMAT_ERROR: 'El ID del ingreso debe tener formato UUID válido',

  // ERROR MESSAGES
  EXPENSE_NOT_FOUND_ERROR: 'Gasto no encontrado',
  INCOME_NOT_FOUND_ERROR: 'Ingreso no encontrado',

  // SUCCESS MESSAGES
  EXPENSE_CREATED_SUCCESSFULLY: 'Gasto creado exitosamente',
  EXPENSE_UPDATED_SUCCESSFULLY: 'Gasto actualizado exitosamente',
  EXPENSE_DELETED_SUCCESSFULLY: 'Gasto eliminado exitosamente',
  EXPENSE_RETRIEVED_SUCCESSFULLY: 'Gasto obtenido exitosamente',
  INCOME_CREATED_SUCCESSFULLY: 'Ingreso creado exitosamente',
  INCOME_UPDATED_SUCCESSFULLY: 'Ingreso actualizado exitosamente',
  INCOME_DELETED_SUCCESSFULLY: 'Ingreso eliminado exitosamente',
  INCOME_RETRIEVED_SUCCESSFULLY: 'Ingreso obtenido exitosamente',
  SUMMARY_RETRIEVED_SUCCESSFULLY: 'Resumen financiero obtenido exitosamente',
  STATS_RETRIEVED_SUCCESSFULLY: 'Estadísticas financieras obtenidas exitosamente',

  // DRAFT
  EXPENSE_DRAFT_CREATED: 'Borrador de gasto creado',
  INCOME_DRAFT_CREATED: 'Borrador de ingreso creado',

  // FILES
  EXPENSE_FILE_UPLOADED_SUCCESSFULLY: 'Archivo subido al gasto correctamente.',
  EXPENSE_FILE_DELETED_SUCCESSFULLY: 'Archivo eliminado del gasto correctamente.',
  EXPENSE_FILE_REQUIRED_ERROR: 'El archivo es obligatorio.',
  EXPENSE_FILE_ID_REQUIRED_ERROR: 'El ID del archivo es obligatorio.',
  EXPENSE_FILE_ID_INVALID_FORMAT_ERROR: 'El ID del archivo no tiene un formato válido (UUID).',
  EXPENSE_FILE_NOT_FOUND_ERROR: 'El archivo no está asociado a este gasto.',

  // INCOME FILES
  INCOME_FILE_UPLOADED_SUCCESSFULLY: 'Archivo subido al ingreso correctamente.',
  INCOME_FILE_DELETED_SUCCESSFULLY: 'Archivo eliminado del ingreso correctamente.',
  INCOME_FILE_REQUIRED_ERROR: 'El archivo es obligatorio.',
  INCOME_FILE_ID_REQUIRED_ERROR: 'El ID del archivo es obligatorio.',
  INCOME_FILE_ID_INVALID_FORMAT_ERROR: 'El ID del archivo no tiene un formato válido (UUID).',
  INCOME_FILE_NOT_FOUND_ERROR: 'El archivo no está asociado a este ingreso.',
} as const;

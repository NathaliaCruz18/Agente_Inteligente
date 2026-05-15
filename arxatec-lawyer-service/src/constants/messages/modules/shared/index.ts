export const SHARED_MESSAGES = {
  PAGE_INVALID_TYPE_ERROR: 'La página debe ser un número entero positivo',
  PAGE_INVALID_VALUE_ERROR: 'La página debe ser un número entero positivo',
  PAGE_MIN_VALUE_ERROR: 'La página no puede ser menor a 1',
  LIMIT_INVALID_TYPE_ERROR: 'El límite debe ser un número entero positivo',
  LIMIT_INVALID_VALUE_ERROR: 'El límite debe ser un número entero positivo',
  LIMIT_MAX_VALUE_ERROR: 'El límite no puede ser mayor a 100',
  LIMIT_MIN_VALUE_ERROR: 'El límite no puede ser menor a 1',
  SEARCH_INVALID_TYPE_ERROR: 'El término de búsqueda debe ser un texto',
  SEARCH_MIN_LENGTH_ERROR: 'El término de búsqueda debe tener al menos 1 carácter',
  SEARCH_MAX_LENGTH_ERROR: 'El término de búsqueda no puede tener más de 100 caracteres',
} as const;

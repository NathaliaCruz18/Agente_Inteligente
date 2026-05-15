export const PLANS_MIDDLEWARE_MESSAGES = {
    // Context errors
    PLAN_CONTEXT_REQUIRED_ERROR: 'Se requiere el contexto del plan.',

    // Subscription errors
    SUBSCRIPTION_NOT_FOUND_ERROR: 'No se encontró la suscripción del workspace.',
    SUBSCRIPTION_NOT_ACTIVE_ERROR: 'La suscripción del workspace no está activa.',

    // Plan errors
    PLAN_NOT_ACTIVE_ERROR: 'El plan del workspace no está activo.',

    // Feature errors
    FEATURE_NOT_AVAILABLE_ERROR: 'La funcionalidad no está disponible en el plan actual.',
    ROLES_NOT_INCLUDED_ERROR: 'Los roles no están incluidos en este plan.',

    // Capacity validation errors
    WORKSPACE_USER_CAPACITY_VALIDATION_ERROR: 'Error al validar la capacidad de usuarios del workspace.',
    WORKSPACE_CASE_CAPACITY_VALIDATION_ERROR: 'Error al validar la capacidad de casos del workspace.',
    STORAGE_CAPACITY_VALIDATION_ERROR: 'Error al validar la capacidad de almacenamiento del workspace.',

    // Limits errors
    PLAN_USER_LIMIT_REACHED_ERROR: 'Se alcanzó el límite de usuarios del plan.',
    CASES_LIMIT_REACHED_ERROR: 'Se alcanzó el límite de casos del plan.',
    AI_CREDITS_LIMIT_REACHED_ERROR: 'Se alcanzó el límite mensual de créditos de IA.',
    STORAGE_LIMIT_REACHED_ERROR: 'Se alcanzó el límite de almacenamiento del workspace.',
    STORAGE_FILE_REQUIRED_ERROR: 'Se requiere un archivo para validar el almacenamiento.',
    // Server errors
    INTERNAL_SERVER_ERROR: 'Error interno del servidor.',
} as const;
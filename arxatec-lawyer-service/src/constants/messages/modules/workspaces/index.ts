export const WORKSPACES_MESSAGES = {
  WORKSPACE_CREATED_SUCCESSFULLY: 'Workspace creado correctamente.',
  WORKSPACE_DELETED_SUCCESSFULLY: 'Workspace eliminado correctamente.',
  WORKSPACE_UPDATED_SUCCESSFULLY: 'Workspace actualizado correctamente.',
  WORKSPACE_GET_SUCCESSFULLY: 'Workspace obtenido correctamente.',
  WORKSPACE_LIST_SUCCESSFULLY: 'Lista de workspaces obtenida correctamente.',
  WORKSPACE_NOT_FOUND_ERROR: 'Workspace no encontrado.',
  WORKSPACE_ID_INVALID_FORMAT_ERROR: 'El ID del workspace debe tener formato UUID válido',
  NO_PERMISSIONS_TO_DELETE_WORKSPACE: 'Solo el propietario puede eliminar el workspace.',
  WORKSPACE_DELETE_S3_ERROR: 'Error al eliminar los archivos del workspace en el almacenamiento.',
  NO_PERMISSIONS_TO_UPDATE_WORKSPACE:
    'Solo el propietario o administrador pueden actualizar el workspace.',
  // FORM
  NAME_REQUIRED_ERROR: 'El nombre es obligatorio',
  NAME_MIN_LENGTH_ERROR: 'El nombre debe tener al menos 3 caracteres',
  NAME_MAX_LENGTH_ERROR: 'El nombre debe tener menos de 100 caracteres',
  // MEMBERS
  MEMBERS_LIST_SUCCESSFULLY: 'Lista de miembros obtenida correctamente.',
  INVITATION_SENT_SUCCESSFULLY: 'Invitación enviada correctamente.',
  INVITATION_ACCEPTED_SUCCESSFULLY: 'Invitación aceptada correctamente.',
  INVITATIONS_LIST_SUCCESSFULLY: 'Lista de invitaciones obtenida correctamente.',
  NO_PERMISSIONS_TO_INVITE_MEMBER: 'Solo el propietario o administrador pueden invitar miembros.',
  USER_ALREADY_MEMBER_ERROR: 'El usuario ya es miembro del workspace.',
  INVITATION_ALREADY_EXISTS_ERROR: 'Ya existe una invitación pendiente para este email.',
  INVITATION_NOT_FOUND_ERROR: 'Invitación no encontrada.',
  INVITATION_ALREADY_PROCESSED_ERROR: 'Esta invitación ya fue procesada.',
  INVITATION_EXPIRED_ERROR: 'La invitación ha expirado.',
  INVITATION_EMAIL_MISMATCH_ERROR: 'Esta invitación no corresponde a tu email.',
  INVITATION_CANCELLED_SUCCESSFULLY: 'Invitación cancelada correctamente.',
  NO_PERMISSIONS_TO_CANCEL_INVITATION:
    'Solo el propietario o administrador pueden cancelar invitaciones.',
  MEMBER_ROLE_UPDATED_SUCCESSFULLY: 'Rol del miembro actualizado correctamente.',
  NO_PERMISSIONS_TO_UPDATE_ROLE: 'Solo el propietario o administrador pueden actualizar roles.',
  MEMBER_REMOVED_SUCCESSFULLY: 'Miembro eliminado correctamente.',
  NO_PERMISSIONS_TO_REMOVE_MEMBER: 'Solo el propietario puede eliminar a otros miembros del workspace.',
  CANNOT_REMOVE_OWNER_ERROR: 'No puedes eliminar al propietario del workspace.',
  CANNOT_REMOVE_YOURSELF_ERROR: 'No puedes eliminarte a ti mismo del workspace.',
  USER_NOT_MEMBER_ERROR: 'El usuario no es miembro del workspace.',
  CANNOT_UPDATE_OWN_ROLE_ERROR: 'No puedes actualizar tu propio rol.',
  ONLY_OWNER_CAN_ASSIGN_OWNER_ROLE_ERROR:
    'Solo el propietario puede asignar el rol de propietario.',
  // INVITATION FORM
  EMAIL_REQUIRED_ERROR: 'El email es obligatorio',
  EMAIL_INVALID_FORMAT_ERROR: 'El email no tiene un formato válido',
  ROLE_INVALID_ERROR: 'El rol especificado no es válido',
  ROLE_REQUIRED_ERROR: 'El rol es obligatorio',
  INVITATION_ID_REQUIRED_ERROR: 'El ID de la invitación es obligatorio',
  INVITATION_ID_INVALID_FORMAT_ERROR: 'El ID de la invitación debe tener formato UUID válido',
  USER_ID_REQUIRED_ERROR: 'El ID del usuario es obligatorio',
  USER_ID_INVALID_FORMAT_ERROR: 'El ID del usuario debe tener formato UUID válido',
  ERROR_SENDING_INVITATION_EMAIL: 'Error sending invitation email',
  //plan
  WORKSPACE_PLAN_NOT_FOUND:
    'No se encontró un plan activo asociado al workspace.',
  BASIC_PLAN_NOT_FOUND_ERROR: 'El plan básico no está disponible. Por favor, contacta con soporte.',
  PLAN_MAX_USERS_LIMIT_REACHED:
    'El plan actual alcanzó el límite máximo de usuarios permitidos.',
} as const;

export const AUTH_MESSAGES = {
  // FORM - ERROR
  FIRST_NAME_REQUIRED_ERROR: 'El nombre es obligatorio',
  FIRST_NAME_MIN_LENGTH_ERROR: 'El nombre debe tener al menos 2 caracteres',

  LAST_NAME_REQUIRED_ERROR: 'El apellido es obligatorio',
  LAST_NAME_MIN_LENGTH_ERROR: 'El apellido debe tener al menos 2 caracteres',

  EMAIL_REQUIRED_ERROR: 'El correo electrónico es obligatorio',
  EMAIL_INVALID_FORMAT_ERROR:
    'El formato del correo electrónico no es válido, revisa que esté escrito correctamente',

  PASSWORD_REQUIRED_ERROR: 'La contraseña es obligatoria',
  PASSWORD_MIN_LENGTH_ERROR: 'La contraseña debe tener al menos 8 caracteres',

  CONFIRM_PASSWORD_REQUIRED_ERROR: 'La confirmación de contraseña es obligatoria',
  CONFIRM_PASSWORD_MIN_LENGTH_ERROR:
    'La confirmación de contraseña debe tener al menos 8 caracteres',

  PASSWORD_CONFIRMATION_NOT_MATCH_ERROR:
    'Las contraseñas no coinciden, vuelve a intentar por favor',

  CODE_REQUIRED_ERROR: 'El código de verificación es obligatorio',
  CODE_MIN_LENGTH_ERROR: 'El código de verificación debe tener exactamente 4 caracteres',
  CODE_PATTERN_ERROR: 'El código de verificación debe contener solo dígitos',
  CODE_ALREADY_SENT_ERROR: 'Ya se envió un código de verificación. Espera unos minutos antes de solicitar otro.',
  
  // SHARED - ERROR
  CODE_DATA_INVALID_ERROR: 'Datos temporales inválidos, vuelve a registrar el usuario.',
  CODE_EXPIRED_OR_NOT_FOUND_ERROR: 'Código expirado o no encontrado, solicita uno nuevo.',
  CODE_INVALID_ERROR: 'Código inválido, solicita uno nuevo.',
  EMAIL_ALREADY_IN_USE_ERROR:
    'El correo electrónico ya está en uso, por favor verifica que el correo electrónico sea correcto.',
  USER_NOT_FOUND_ERROR:
    'Usuario no encontrado, por favor verifica que el correo electrónico sea correcto.',
  MAX_ATTEMPTS_ERROR: 'Se superó el máximo de intentos. Solicita un nuevo código.',
  INVALID_CREDENTIALS_ERROR:
    'Credenciales inválidas, revisa que el correo electrónico y la contraseña sean correctos.',
  USER_NOT_VERIFIED_ERROR:
    'El usuario no está verificado, por favor verifica tu correo electrónico.',

  GOOGLE_TOKEN_INVALID_ERROR: 'Token de Google inválido',
  GOOGLE_TOKEN_REQUIRED_ERROR: 'Token de Google es obligatorio',
  GOOGLE_TOKEN_MIN_LENGTH_ERROR: 'Token de Google debe tener al menos 10 caracteres',
  GOOGLE_PROFILE_EMAIL_MISSING_ERROR: 'El correo electrónico del perfil de Google es obligatorio',
  MICROSOFT_PROFILE_EMAIL_MISSING_ERROR:
    'El correo electrónico del perfil de Microsoft es obligatorio',
  // SHARED - SUCCESS
  PASSWORD_RESET_SUCCESSFULLY: 'Contraseña restablecida correctamente.',
  USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY: 'Usuario verificado y registrado correctamente.',
  CODE_VERIFICATION_SENT_SUCCESSFULLY: 'Código de verificación enviado correctamente.',
  CODE_VERIFICATION_CORRECT_SUCCESSFULLY: 'Código de verificación correctamente.',
  SUCCESSFUL_LOGIN: 'Ingreso exitoso',
  GOOGLE_LOGIN_SUCCESSFUL: 'Inicio de sesión con Google exitoso',
  MICROSOFT_LOGIN_SUCCESSFUL: 'Inicio de sesión con Microsoft exitoso',
} as const;

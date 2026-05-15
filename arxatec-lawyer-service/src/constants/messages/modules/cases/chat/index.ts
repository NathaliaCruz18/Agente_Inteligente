export const CASES_CHAT_MESSAGES = {
  // ERROR MESSAGES
  CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso debe ser UUID',
  LAWYER_NO_ASSIGNED_ERROR: 'No puedes enviar mensajes a un caso sin un abogado asignado',
  CLIENT_NO_ASSIGNED_ERROR: 'No puedes enviar mensajes a un caso sin un cliente asignado',
  MESSAGE_CONTENT_REQUIRED_ERROR: 'El contenido del mensaje es obligatorio',
  MESSAGE_CONTENT_MIN_LENGTH_ERROR: 'El mensaje no puede estar vacío',
  MESSAGE_CONTENT_MAX_LENGTH_ERROR: 'El mensaje no debe superar 2000 caracteres',

  // SUCCESS MESSAGES
  NOTIFICATION_MESSAGE_SENT: 'Recibiste un nuevo mensaje',
  NOTIFICATION_MESSAGE_SENT_DESCRIPTION: 'Nuevo mensaje en el caso ',
  CASE_MESSAGES_SUCCESSFULLY: 'Mensajes obtenidos correctamente',
  MESSAGE_SENT_SUCCESSFULLY: 'Mensaje enviado correctamente',
} as const;

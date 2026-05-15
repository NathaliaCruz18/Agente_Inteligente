export const DOCUMENTS_FOLDERS_MESSAGES = {
  // File
  FOLDER_DELETE_FAILED: 'No se pudo eliminar la carpeta.',
  FILE_DELETE_FAILED: 'No se pudo eliminar el archivo.',
  FILE_ID_INVALID_FORMAT_ERROR: 'El ID del archivo no tiene un formato v?lido (UUID).',
  FILE_NOT_FOUND_ERROR: 'No se encontr? el archivo especificado.',
  FILE_IS_ALREDY_ARCHIVED_ERROR: 'El archivo ya est? archivado.',
  FILE_ARCHIVED_SUCCESSFULLY: 'Archivo archivado correctamente.',
  FILE_IS_NOT_ARCHIVED_ERROR: 'El archivo no est? archivado.',
  FILE_RESTORED_SUCCESSFULLY: 'Archivo restaurado correctamente.',
  FILE_NAME_REQUIRED_ERROR: 'El nombre del archivo es obligatorio.',
  FILE_NAME_MAX_LENGTH_ERROR: 'El nombre no puede exceder los 255 caracteres.',
  FILE_NAME_UPDATED_SUCCESSFULLY: 'Nombre del archivo actualizado correctamente.',
  FILE_DELETED_SUCCESSFULLY: 'Archivo eliminado correctamente.',
  FILE_FAILED_TO_DELETE_ERROR: 'No se pudo eliminar el archivo.',
  FILE_GET_SUCCESSFULLY: 'Archivo obtenido correctamente.',
  FILE_GET_URL_SUCCESSFULLY: 'URL del archivo obtenida correctamente.',
  FILE_MOVED_SUCCESSFULLY: 'Archivo movido correctamente.',
  FILES_COPIED_SUCCESSFULLY: 'Archivos copiados correctamente.',
  CLOUD_FILES_IMPORTED_TO_WORKSPACE_SUCCESSFULLY:
    'Los archivos se importaron correctamente al espacio de trabajo.',
  CLOUD_IMPORT_MAX_FILES_ERROR:
    'La importaci?n supera el l?mite de archivos permitidos en una sola operaci?n (300). Reduce la selecci?n o importa por partes.',
  FILE_IDS_REQUIRED_ERROR: 'Debes indicar al menos un archivo para copiar.',
  FILE_IDS_MAX_BATCH_ERROR: 'Se permite un n?mero m?ximo de archivos por solicitud.',
  COPY_SELECTION_REQUIRED_ERROR:
    'Debes indicar al menos un archivo o carpeta para copiar.',
  COPY_SELECTION_MAX_BATCH_ERROR:
    'Se permite un m?ximo de 50 elementos (archivos y carpetas) por solicitud.',
  FOLDER_COPY_INVALID_TARGET_ERROR:
    'No puedes copiar una carpeta dentro de s? misma o de una de sus subcarpetas.',
  FILE_UNABLE_GENERATE_UNIQUE_FILE_NAME_ERROR: 'No se pudo generar un nombre de archivo ?nico.',
  FILE_UPLOAD_SUCCESSFULLY: 'Archivo subido correctamente.',
  FILE_UPLOAD_REQUIRED_ERROR: 'Se requiere un archivo para subir.',
  STORAGE_QUOTA_EXCEEDED_ERROR: 'Has excedido tu l?mite de almacenamiento.',
  INGEST_FILE_TO_ASSISTANT_ERROR: 'No se pudo ingestar el archivo al asistente.',
  FILE_TRANSCRIPTION_ERROR: 'No se pudo transcribir el archivo.',
  STORAGE_CAPACITY_VALIDATION_ERROR:
    'No se pudo validar la capacidad de almacenamiento del workspace.',
    
  // Folder
  FOLDER_NAME_REQUIRED_ERROR: 'El nombre de la carpeta es obligatorio.',
  DUPLICATE_FOLDER_NAME_ERROR: 'Ya existe una carpeta con el mismo nombre en este nivel.',
  FOLDER_DELETED_SUCCESSFULLY: 'Carpeta eliminada permanentemente.',
  FOLDER_NOT_FOUND_ERROR: 'No se encontr? la carpeta especificada.',
  FOLDER_FORBIDDEN_ERROR: 'No tienes permiso para modificar esta carpeta.',
  FOLDER_ID_INVALID_FORMAT_ERROR: 'El ID de la carpeta no tiene un formato v?lido (UUID).',
  FOLDER_NAME_MAX_LENGTH_ERROR: 'El nombre de la carpeta no puede exceder los 255 caracteres.',
  FOLDER_NAME_UPDATED_SUCCESSFULLY: 'Nombre de la carpeta actualizado correctamente.',
  FOLDER_PARENT_NOT_FOUND_ERROR: 'No se encontr? la carpeta padre especificada.',
  FOLDER_PARENT_FORBIDDEN_ERROR: 'No tienes permiso para crear dentro de esta carpeta.',
  FOLDER_ARCHIVED_ERROR: 'No se puede crear dentro de una carpeta archivada.',
  FOLDER_NAME_INVALID_TYPE_ERROR: 'El nombre de la carpeta debe ser un texto v?lido.',
  FOLDER_NAME_MIN_LENGTH_ERROR: 'El nombre debe tener al menos 1 car?cter.',
  FOLDER_CREATED_SUCCESSFULLY: 'Carpeta creada correctamente.',
  FOLDER_ARCHIVED_SUCCESSFULLY: 'Carpeta archivada correctamente.',
  FOLDER_RESTORED_SUCCESSFULLY: 'Carpeta restaurada correctamente.',
  PARENT_ID_INVALID_FORMAT_ERROR: 'El ID de la carpeta padre no tiene un formato v?lido (UUID).',
  FOLDER_GET_SUCCESSFULLY: 'Carpetas obtenidas correctamente.',

  // CASE
  CASE_NOT_FOUND_ERROR: 'No se encontr? el caso especifico.',
  CASE_FOLDER_MISMATCH_ERROR: 'Hubo un error en la carpeta de casos',
  CASE_ID_INVALID_FORMAT_ERROR: 'El ID del caso no tiene un formato v?lido (UUID).',
  // Download
  FOLDER_DOWNLOAD_MIN_ITEMS_ERROR: 'Se debe proporcionar al menos un elemento para descargar.',
  FOLDER_DOWNLOAD_MAX_ITEMS_ERROR: 'Se permite un m?ximo de 100 elementos para descargar.',
  FOLDER_DOWNLOAD_ITEM_ID_REQUIRED_ERROR: 'El ID del elemento es obligatorio para la descarga.',
  FOLDER_DOWNLOAD_ITEM_TYPE_INVALID_ERROR: 'El tipo de elemento debe ser "folder" o "file".',
  FOLDER_DOWNLOAD_FILE_ID_NOT_FOUND_ERROR:
    'No se encontr? el archivo especificado para la descarga.',
  FOLDER_DOWNLOAD_FOLDER_ID_NOT_FOUND_ERROR:
    'No se encontr? la carpeta especificada para la descarga.',
  FOLDER_DOWNLOAD_FILES_ID_NOT_FOUND_ERROR:
    'No se encontr? los archivos especificados para la descarga.',
  FOLDER_DOWNLOAD_ERROR_CREATING_ZIP: 'Error al crear el archivo ZIP para la descarga.',

  STORAGE_USER_NOT_FOUND: 'No se encontro el usuario.',
  STORAGE_GET_SUCCESSFULLY: 'Informaci?n de almacenamiento obtenida correctamente.',

  // Document Blocks
  DOCUMENT_BLOCKS_GET_SUCCESSFULLY: 'Bloques del documento obtenidos correctamente.',
  DOCUMENT_BLOCKS_CREATED_SUCCESSFULLY: 'Bloque creado correctamente.',
  DOCUMENT_BLOCKS_UPDATED_SUCCESSFULLY: 'Bloque actualizado correctamente.',
  DOCUMENT_BLOCKS_DELETED_SUCCESSFULLY: 'Bloque eliminado correctamente.',
  DOCUMENT_BLOCKS_NOT_FOUND_ERROR: 'No se encontraron bloques para el documento especificado.',
  DOCUMENT_BLOCK_NOT_FOUND_ERROR: 'No se encontr? el bloque especificado.',

  // Google Drive OAuth
  GOOGLE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR:
    'La integraci?n con Google Drive no est? configurada en el servidor.',
  GOOGLE_DRIVE_OAUTH_REFRESH_TOKEN_REQUIRED_ERROR:
    'No se recibi? refresh token de Google. Vuelve a conectar y acepta el acceso offline.',
  GOOGLE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR: 'No se pudo completar la conexi?n con Google Drive.',
  GOOGLE_DRIVE_ACCOUNTS_LIST_SUCCESS: 'Cuentas de Google Drive obtenidas correctamente.',
  GOOGLE_DRIVE_DISCONNECT_SUCCESS: 'Google Drive desconectado correctamente.',
  GOOGLE_DRIVE_WORKSPACE_REQUIRED_ERROR:
    'Se requiere un workspace v?lido para conectar Google Drive.',
  GOOGLE_DRIVE_WORKSPACE_ACCESS_DENIED_ERROR:
    'No tienes acceso a este workspace o ya no eres miembro.',
  GOOGLE_DRIVE_NOT_CONNECTED_ERROR:
    'No hay una cuenta de Google Drive conectada para este workspace. Conecta Google Drive primero.',
  GOOGLE_DRIVE_ACCOUNT_NOT_FOUND_ERROR:
    'No se encontr? la cuenta de Google Drive indicada para este workspace.',
  GOOGLE_DRIVE_FILES_LIST_SUCCESS: 'Listado de Google Drive obtenido correctamente.',
  GOOGLE_DRIVE_FILE_METADATA_SUCCESS: 'Metadatos del archivo de Google Drive obtenidos correctamente.',
  GOOGLE_DRIVE_PREVIEW_URL_SUCCESS: 'Enlace de previsualizaci?n de Google Drive obtenido correctamente.',
  GOOGLE_DRIVE_FILE_NOT_FOUND_ERROR: 'No se encontr? el archivo en Google Drive.',
  GOOGLE_DRIVE_API_ERROR: 'Error al comunicarse con Google Drive.',
  GOOGLE_DRIVE_FOLDER_NOT_FILE_ERROR:
    'Este elemento es una carpeta de Google Drive; usa listado o descarga de archivos dentro.',

  // OneDrive OAuth
  ONE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR:
    'La integraci?n con OneDrive no est? configurada en el servidor.',
  ONE_DRIVE_OAUTH_REFRESH_TOKEN_REQUIRED_ERROR:
    'No se recibi? refresh token de Microsoft. Vuelve a conectar y acepta el acceso offline.',
  ONE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR: 'No se pudo completar la conexi?n con OneDrive.',
  ONE_DRIVE_ACCOUNTS_LIST_SUCCESS: 'Cuentas de OneDrive obtenidas correctamente.',
  ONE_DRIVE_DISCONNECT_SUCCESS: 'OneDrive desconectado correctamente.',
  ONE_DRIVE_WORKSPACE_REQUIRED_ERROR:
    'Se requiere un workspace v?lido para conectar OneDrive.',
  ONE_DRIVE_WORKSPACE_ACCESS_DENIED_ERROR:
    'No tienes acceso a este workspace o ya no eres miembro.',
  ONE_DRIVE_NOT_CONNECTED_ERROR:
    'No hay una cuenta de OneDrive conectada para este workspace. Conecta OneDrive primero.',
  ONE_DRIVE_ACCOUNT_NOT_FOUND_ERROR:
    'No se encontr? la cuenta de OneDrive indicada para este workspace.',
  ONE_DRIVE_FILES_LIST_SUCCESS: 'Listado de OneDrive obtenido correctamente.',
  ONE_DRIVE_FILE_METADATA_SUCCESS: 'Metadatos del archivo de OneDrive obtenidos correctamente.',
  ONE_DRIVE_PREVIEW_URL_SUCCESS: 'Enlace de previsualizaci?n de OneDrive obtenido correctamente.',
  ONE_DRIVE_FILE_NOT_FOUND_ERROR: 'No se encontr? el archivo en OneDrive.',
  ONE_DRIVE_API_ERROR: 'Error al comunicarse con OneDrive.',
  ONE_DRIVE_FOLDER_NOT_FILE_ERROR:
    'Este elemento es una carpeta de OneDrive; usa listado o descarga de archivos dentro.',

  // Cola de trabajo
  FILE_PROCESSING_ENQUEUE_FAILED_WARNING:
    'No se pudo encolar el procesamiento del archivo.',
  FILE_IMPORTED_PROCESSING_ENQUEUE_FAILED_WARNING:
    'No se pudo encolar el procesamiento del archivo importado.',
  UNKNOWN_PROCESSING_ERROR:
    'Ocurrió un error desconocido durante el procesamiento.',

  // Documentos legales
  LIST_SUCCESSFULLY: 'Documentos legales listados correctamente.',
  FETCH_ERROR: 'Ocurrió un error al obtener los documentos legales del asistente.',
  INVALID_DATE_FORMAT_ERROR: 'El formato de la fecha debe ser YYYY-MM-DD.',
  DOCUMENT_ID_INVALID_FORMAT_ERROR: 'El ID del documento no tiene un formato válido (UUID).',
  USER_ID_INVALID_FORMAT_ERROR: 'El ID del usuario no tiene un formato válido (UUID).',
  VERSION_MIN_VALUE_ERROR: 'La versión debe ser un número mayor o igual a 1.',
  DOCUMENT_GET_SUCCESSFULLY: 'Documento legal obtenido correctamente.',
  DOCUMENT_NOT_FOUND_ERROR: 'No se encontró el documento legal especificado.',
};

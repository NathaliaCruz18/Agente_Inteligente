export const FILE_PROCESSING_WORKER_MESSAGES = {
    QUEUED_MESSAGE: 'Archivo subido y encolado para procesamiento en segundo plano',
    TEXT_EXTRACTED_SUCCESSFULLY: 'Texto extraído correctamente',
    NO_EXTRACTABLE_TEXT_FOUND: 'No se encontró texto extraíble en el archivo',
    TEXT_EXTRACTION_FAILED: 'No se pudo extraer el texto',
    ASSISTANT_INGESTION_COMPLETED: 'Ingesta en el asistente completada correctamente',
    ENTITY_DETECTION_FAILED: 'No se pudieron detectar entidades',
    ENTITIES_PROCESSED_SUCCESSFULLY: 'Entidades procesadas correctamente',
    TIMELINE_DETECTION_FAILED: 'No se pudo procesar la línea de tiempo',
    TIMELINE_PROCESSED_SUCCESSFULLY: 'Línea de tiempo procesada correctamente',
    PROCESSING_SYNCED_SUCCESSFULLY: 'Procesamiento sincronizado correctamente',
    ASSISTANT_INGESTION_FAILED: 'No se pudo completar la ingesta en el asistente',
    ENTITIES_NOT_PROCESSED_DUE_TO_PREVIOUS_FAILURE:
        'Las entidades no se procesaron debido a un fallo previo',
    TIMELINE_NOT_PROCESSED_DUE_TO_PREVIOUS_FAILURE:
        'La línea de tiempo no se procesó debido a un fallo previo',
    FINAL_SYNCHRONIZATION_FAILED: 'La sincronización final falló',
    UNKNOWN_PROCESSING_ERROR: 'Ocurrió un error desconocido durante el procesamiento',
    NO_EXTRACTABLE_TEXT_WARNING: 'No se encontró texto extraíble en el archivo',
    TEXT_EXTRACTION_FAILED_WARNING: 'No se pudo extraer el texto del documento',
    ENTITIES_IDENTIFICATION_FAILED_WARNING:
        'No se pudieron identificar personas y roles',
    TIMELINE_DETECTION_FAILED_WARNING:
        'No se pudieron detectar eventos y fechas',
    TRANSCRIPTION_SKIPPED_NON_TEXT_DOCUMENT:
        'Transcripción omitida: solo aplica a documentos de texto (txt, pdf, doc, docx, ppt, pptx)',
    ASSISTANT_INGEST_SKIPPED_NON_TEXT_DOCUMENT:
        'Ingesta en el asistente omitida: no aplica a imágenes, vídeos u otros archivos sin texto de documento',
    ENTITIES_SKIPPED_NON_TEXT_DOCUMENT:
        'Entidades omitidas: no aplica a este tipo de archivo',
    TIMELINE_SKIPPED_NON_TEXT_DOCUMENT:
        'Línea de tiempo omitida: no aplica a este tipo de archivo',
} as const;
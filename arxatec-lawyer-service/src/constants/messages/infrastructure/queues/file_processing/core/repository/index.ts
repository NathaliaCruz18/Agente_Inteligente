import type { FileProcessingStatus } from '../../../../../../../infrastructure/queues/file_processing/constants';


export const FILE_PROCESSING_NOTIFICATION_TITLES: Record<
    FileProcessingStatus,
    string
> = {
    queued: 'Documento en cola',
    processing: 'Procesando documento',
    completed: 'Documento procesado',
    partially_completed: 'Documento procesado parcialmente',
    failed: 'Error al procesar documento',
} as const;

export const FILE_PROCESSING_FALLBACK_MESSAGES = {
    DEFAULT_FILE_NAME: 'archivo',
} as const;

export const buildFileProcessingNotificationDescription = (
    status: FileProcessingStatus,
    fileName: string,
): string => {
    const descriptions: Record<FileProcessingStatus, string> = {
        queued: `El archivo "${fileName}" está en cola`,
        processing: `El archivo "${fileName}" se está procesando`,
        completed: `"${fileName}" fue procesado exitosamente`,
        partially_completed: `"${fileName}" fue procesado con advertencias`,
        failed: `No se pudo procesar "${fileName}"`,
    };

    return descriptions[status];
};
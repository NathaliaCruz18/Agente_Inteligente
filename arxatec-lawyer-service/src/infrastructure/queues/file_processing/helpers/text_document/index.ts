import { extname } from 'node:path';

/** MIME types that are sent to transcripción + ingesta en el asistente (solo documentos con texto extraíble). */
const TEXT_DOCUMENT_MIME_EXACT = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

const TEXT_DOCUMENT_EXTENSIONS = new Set([
  '.txt',
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
]);

export function isAssistantIngestTextDocument(mimeType: string, fileName?: string): boolean {
  const normalized = mimeType.trim().toLowerCase();
  if (normalized.startsWith('text/')) return true;
  if (TEXT_DOCUMENT_MIME_EXACT.has(normalized)) return true;
  if (!fileName) return false;
  const ext = extname(fileName).toLowerCase();
  return TEXT_DOCUMENT_EXTENSIONS.has(ext);
}

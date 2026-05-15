import path from 'path';

/** Extension → MIME for common office, image, and archive types. */
const EXT_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.zip': 'application/zip',
  '.rar': 'application/x-rar-compressed',
  '.7z': 'application/x-7z-compressed',
  '.rtf': 'application/rtf',
  '.md': 'text/markdown',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const MIME_TO_EXT: Record<string, string> = {};
for (const [ext, mime] of Object.entries(EXT_TO_MIME)) {
  if (!(mime in MIME_TO_EXT)) {
    MIME_TO_EXT[mime] = ext;
  }
}

const GENERIC_MIME = new Set([
  '',
  'application/octet-stream',
  'binary/octet-stream',
  'application/x-download',
  'application/unknown',
  'application/force-download',
]);

function stripContentTypeParams(contentType: string): string {
  const idx = contentType.indexOf(';');
  return (idx === -1 ? contentType : contentType.slice(0, idx)).trim();
}

/**
 * Picks a reliable MIME type from the filename and an optional declared type.
 * Cloud/CDN responses often use application/octet-stream even for PDFs; the DB and S3 then
 * store a wrong type and clients cannot open files. Prefer the extension when declared
 * type is missing or generic, and when the declared type conflicts with the extension.
 */
export function resolveMimeTypeForFile(
  fileName: string,
  declaredMimeType: string | null | undefined,
): string {
  const ext = path.extname(fileName).toLowerCase();
  const fromExt = ext ? EXT_TO_MIME[ext] ?? null : null;

  const raw = declaredMimeType?.trim() ?? '';
  const baseMime = raw ? stripContentTypeParams(raw) : '';
  const baseLower = baseMime.toLowerCase();
  const isGeneric = !baseLower || GENERIC_MIME.has(baseLower);

  if (fromExt && isGeneric) {
    return fromExt;
  }

  if (fromExt && baseLower && !isGeneric) {
    const expectedExt = MIME_TO_EXT[baseLower];
    if (expectedExt && expectedExt !== ext) {
      return fromExt;
    }
  }

  if (baseMime && !isGeneric) {
    return baseMime;
  }

  return fromExt ?? 'application/octet-stream';
}

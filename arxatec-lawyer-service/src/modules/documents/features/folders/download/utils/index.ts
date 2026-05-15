import path from 'path';

// Utility function to get file extension from mime type
function getExtensionFromMimeType(mimeType: string | null): string {
  if (!mimeType) return '';

  const mimeToExt: Record<string, string> = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
    'text/plain': '.txt',
    'text/csv': '.csv',
    'application/json': '.json',
    'application/xml': '.xml',
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar',
    'application/x-7z-compressed': '.7z',
  };

  return mimeToExt[mimeType] || '';
}

// Utility function to ensure file has extension
export function ensureFileExtension(fileName: string, mimeType: string | null): string {
  const ext = path.extname(fileName);

  // If file already has extension, return as is
  if (ext) return fileName;

  // Try to get extension from mime type
  const mimeExt = getExtensionFromMimeType(mimeType);
  return mimeExt ? `${fileName}${mimeExt}` : fileName;
}

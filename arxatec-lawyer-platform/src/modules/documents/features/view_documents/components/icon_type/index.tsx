import type { LucideIcon } from "lucide-react";
import {
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  FileSpreadsheet,
  FileCode,
  FileArchive,
  File,
  Presentation,
  FileJson,
  Database,
  FileType,
  FileCog,
} from "lucide-react";

interface Props {
  mimeType: string;
  className?: string;
}

const MIME_TO_ICON: Record<string, LucideIcon> = {
  // PDF
  "application/pdf": FileText,

  // Text documents
  "application/msword": FileText,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    FileText,
  "application/vnd.oasis.opendocument.text": FileText,
  "text/plain": FileText,
  "text/rtf": FileText,
  "application/rtf": FileText,

  // Spreadsheets
  "application/vnd.ms-excel": FileSpreadsheet,
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    FileSpreadsheet,
  "application/vnd.oasis.opendocument.spreadsheet": FileSpreadsheet,
  "text/csv": FileSpreadsheet,

  // Presentations
  "application/vnd.ms-powerpoint": Presentation,
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    Presentation,
  "application/vnd.oasis.opendocument.presentation": Presentation,

  // Images
  "image/jpeg": FileImage,
  "image/jpg": FileImage,
  "image/png": FileImage,
  "image/gif": FileImage,
  "image/bmp": FileImage,
  "image/webp": FileImage,
  "image/tiff": FileImage,
  "image/svg+xml": FileImage,
  "image/x-icon": FileImage,
  "image/vnd.microsoft.icon": FileImage,
  "image/heic": FileImage,
  "image/heif": FileImage,

  // Movies
  "video/mp4": FileVideo,
  "video/mpeg": FileVideo,
  "video/quicktime": FileVideo,
  "video/x-msvideo": FileVideo,
  "video/x-ms-wmv": FileVideo,
  "video/webm": FileVideo,
  "video/ogg": FileVideo,
  "video/3gpp": FileVideo,
  "video/x-flv": FileVideo,

  // Audio
  "audio/mpeg": FileAudio,
  "audio/mp3": FileAudio,
  "audio/wav": FileAudio,
  "audio/ogg": FileAudio,
  "audio/webm": FileAudio,
  "audio/aac": FileAudio,
  "audio/x-m4a": FileAudio,
  "audio/flac": FileAudio,
  "audio/x-ms-wma": FileAudio,

  // Compressed files
  "application/zip": FileArchive,
  "application/x-rar-compressed": FileArchive,
  "application/x-7z-compressed": FileArchive,
  "application/x-tar": FileArchive,
  "application/gzip": FileArchive,
  "application/x-bzip2": FileArchive,

  // Code and development
  "text/html": FileCode,
  "text/css": FileCode,
  "text/javascript": FileCode,
  "application/javascript": FileCode,
  "application/typescript": FileCode,
  "text/x-python": FileCode,
  "text/x-java": FileCode,
  "text/x-c": FileCode,
  "text/x-c++": FileCode,
  "text/x-php": FileCode,
  "text/x-ruby": FileCode,
  "text/x-go": FileCode,
  "text/x-rust": FileCode,
  "application/x-sh": FileCode,

  // JSON and XML
  "application/json": FileJson,
  "application/ld+json": FileJson,
  "application/xml": FileType,
  "text/xml": FileType,

  // Database
  "application/sql": Database,
  "application/x-sqlite3": Database,

  // Binary and executables
  "application/octet-stream": FileCog,
  "application/x-msdownload": FileCog,
  "application/x-executable": FileCog,

  // Fonts
  "font/ttf": FileType,
  "font/otf": FileType,
  "font/woff": FileType,
  "font/woff2": FileType,
  "application/font-woff": FileType,
};

export const IconType: React.FC<Props> = ({
  mimeType,
  className = "size-4",
}) => {
  const Icon = MIME_TO_ICON[mimeType] ?? File;
  return <Icon className={className} />;
};

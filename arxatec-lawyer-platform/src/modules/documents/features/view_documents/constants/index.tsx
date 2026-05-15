import { FileType } from "@/types";
import { Mime } from "@/types/file_mime";
import {
  FileText,
  FileSpreadsheet,
  Presentation,
  Type,
  Code,
  Image,
  Archive,
  Video,
  Music,
  Folder,
  File,
} from "lucide-react";

export const FORMAT_TYPES = [
  {
    label: "PDF",
    value: [Mime.PDF],
    icon: FileText,
  },
  {
    label: "Word",
    value: [Mime.DOCX, Mime.MS_WORD],
    icon: FileText,
  },
  {
    label: "Excel",
    value: [Mime.XLSX, Mime.XLS],
    icon: FileSpreadsheet,
  },
  {
    label: "PowerPoint",
    value: [Mime.PPTX, Mime.MS_POWERPOINT],
    icon: Presentation,
  },
  {
    label: "Texto plano",
    value: [Mime.TEXT_PLAIN],
    icon: Type,
  },
  {
    label: "CSV",
    value: [Mime.CSV],
    icon: FileSpreadsheet,
  },
  {
    label: "JSON",
    value: [Mime.JSON],
    icon: Code,
  },
  {
    label: "XML",
    value: [Mime.XML_APPLICATION, Mime.XML_TEXT],
    icon: Code,
  },
  {
    label: "HTML",
    value: [Mime.HTML],
    icon: Code,
  },
  {
    label: "Imágenes",
    value: [
      Mime.JPEG,
      Mime.PNG,
      Mime.GIF,
      Mime.WEBP,
      Mime.SVG_XML,
      Mime.BMP,
      Mime.TIFF,
      Mime.HEIC,
      Mime.HEIF,
    ],
    icon: Image,
  },
  {
    label: "Archivos comprimidos",
    value: [
      Mime.ZIP,
      Mime.RAR,
      Mime.SEVEN_ZIP,
      Mime.TAR,
      Mime.GZIP,
    ],
    icon: Archive,
  },
  {
    label: "Videos",
    value: [
      Mime.MP4,
      Mime.AVI,
      Mime.QUICKTIME,
      Mime.WEBM_VIDEO,
    ],
    icon: Video,
  },
  {
    label: "Audio",
    value: [
      Mime.MPEG_AUDIO,
      Mime.WAV,
      Mime.OGG_AUDIO,
    ],
    icon: Music,
  },
  {
    label: "RTF",
    value: [Mime.RTF],
    icon: FileText,
  },
  {
    label: "OpenDocument",
    value: [
      Mime.OPEN_DOCUMENT_TEXT,
      Mime.OPEN_DOCUMENT_SHEET,
      Mime.OPEN_DOCUMENT_PRESENTATION,
    ],
    icon: FileText,
  },
];

export const FILES_TYPES = [
  {
    label: "Carpeta",
    value: FileType.FOLDER,
    icon: Folder,
  },
  {
    label: "Archivo",
    value: FileType.FILE,
    icon: File,
  },
];

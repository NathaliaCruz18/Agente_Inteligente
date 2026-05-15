export const Mime = {
  PDF: "application/pdf",

  MS_WORD: "application/msword",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  PNG: "image/png",
  JPEG: "image/jpeg",
  WEBP: "image/webp",
  GIF: "image/gif",
  SVG_XML: "image/svg+xml",
  BMP: "image/bmp",
  TIFF: "image/tiff",
  HEIC: "image/heic",
  HEIF: "image/heif",
  ICO: "image/x-icon",

  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  XLS: "application/vnd.ms-excel",

  PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  MS_POWERPOINT: "application/vnd.ms-powerpoint",

  TEXT_PLAIN: "text/plain",
  CSV: "text/csv",
  JSON: "application/json",
  XML_APPLICATION: "application/xml",
  XML_TEXT: "text/xml",
  HTML: "text/html",
  RTF: "application/rtf",

  ZIP: "application/zip",
  RAR: "application/vnd.rar",
  SEVEN_ZIP: "application/x-7z-compressed",
  TAR: "application/x-tar",
  GZIP: "application/gzip",

  MP4: "video/mp4",
  AVI: "video/x-msvideo",
  QUICKTIME: "video/quicktime",
  WEBM_VIDEO: "video/webm",

  MPEG_AUDIO: "audio/mpeg",
  WAV: "audio/wav",
  OGG_AUDIO: "audio/ogg",

  OPEN_DOCUMENT_TEXT: "application/vnd.oasis.opendocument.text",
  OPEN_DOCUMENT_SHEET: "application/vnd.oasis.opendocument.spreadsheet",
  OPEN_DOCUMENT_PRESENTATION: "application/vnd.oasis.opendocument.presentation",
} as const;

export type KnownMimeType = (typeof Mime)[keyof typeof Mime];

export interface MimeExtensionAssociation {
  readonly mime: string;
  readonly extensions: readonly string[];
}

export const CASE_DOCUMENT_FILE_ASSOCIATIONS: readonly MimeExtensionAssociation[] =
  [
    { mime: Mime.PDF, extensions: ["pdf"] },
    { mime: Mime.MS_WORD, extensions: ["doc"] },
    { mime: Mime.DOCX, extensions: ["docx"] },
    { mime: Mime.PNG, extensions: ["png"] },
    { mime: Mime.JPEG, extensions: ["jpg", "jpeg"] },
    { mime: Mime.WEBP, extensions: ["webp"] },
    { mime: Mime.XLSX, extensions: ["xlsx"] },
    { mime: Mime.XLS, extensions: ["xls"] },
    { mime: Mime.PPTX, extensions: ["pptx"] },
    { mime: Mime.MS_POWERPOINT, extensions: ["ppt"] },
  ] as const satisfies readonly MimeExtensionAssociation[];

export const MIME_INFERENCE_EXTRA_ASSOCIATIONS: readonly MimeExtensionAssociation[] =
  [
    { mime: Mime.GIF, extensions: ["gif"] },
    { mime: Mime.SVG_XML, extensions: ["svg"] },
    { mime: Mime.BMP, extensions: ["bmp"] },
    { mime: Mime.TIFF, extensions: ["tif", "tiff"] },
    { mime: Mime.HEIC, extensions: ["heic"] },
    { mime: Mime.HEIF, extensions: ["heif"] },
    { mime: Mime.ICO, extensions: ["ico"] },

    { mime: Mime.TEXT_PLAIN, extensions: ["txt"] },
    { mime: Mime.CSV, extensions: ["csv"] },
    { mime: Mime.JSON, extensions: ["json"] },
    { mime: Mime.HTML, extensions: ["html", "htm"] },
    { mime: Mime.RTF, extensions: ["rtf"] },
    { mime: Mime.XML_APPLICATION, extensions: ["xml"] },

    { mime: Mime.OPEN_DOCUMENT_TEXT, extensions: ["odt"] },
    { mime: Mime.OPEN_DOCUMENT_SHEET, extensions: ["ods"] },
    { mime: Mime.OPEN_DOCUMENT_PRESENTATION, extensions: ["odp"] },

    { mime: Mime.ZIP, extensions: ["zip"] },
    { mime: Mime.RAR, extensions: ["rar"] },
    { mime: Mime.SEVEN_ZIP, extensions: ["7z"] },
    { mime: Mime.TAR, extensions: ["tar"] },
    { mime: Mime.GZIP, extensions: ["gz"] },

    { mime: Mime.MP4, extensions: ["mp4"] },
    { mime: Mime.AVI, extensions: ["avi"] },
    { mime: Mime.WEBM_VIDEO, extensions: ["webm"] },
    { mime: Mime.QUICKTIME, extensions: ["mov"] },

    { mime: Mime.MPEG_AUDIO, extensions: ["mp3"] },
    { mime: Mime.WAV, extensions: ["wav"] },
    { mime: Mime.OGG_AUDIO, extensions: ["ogg"] },
  ];

export const CASE_DOCUMENT_UPLOAD_MAX_BYTES = 10 * 1024 * 1024;

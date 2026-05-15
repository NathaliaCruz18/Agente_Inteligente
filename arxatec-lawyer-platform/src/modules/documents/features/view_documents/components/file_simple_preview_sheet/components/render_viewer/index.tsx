import {
  SimplePdfViewer,
  SimpleImageViewer,
  SimpleOfficeViewer,
  SimpleDocxViewer,
  SimpleXlsxViewer,
  SimpleVideoPlayer,
  SimpleAudioPlayer,
  SimpleSourceViewer,
  SimpleUnknowViewer,
} from "..";
import { inferMimeTypeFromFileName } from "../../../../utilities";

interface Props {
  file: File;
  url: string;
}

function effectiveMimeType(file: File): string {
  const t = file.type.trim().toLowerCase();
  if (t && t !== "application/octet-stream" && t !== "binary/octet-stream") {
    return t;
  }
  return inferMimeTypeFromFileName(file.name) ?? t;
}

export const RenderViewer: React.FC<Props> = ({ file, url }) => {
  const mimeType = effectiveMimeType(file);

  // PDF
  if (mimeType === "application/pdf")
    return <SimplePdfViewer url={url} fileName={file.name} />;

  // Images
  if (mimeType.startsWith("image/"))
    return <SimpleImageViewer url={url} mimeType={mimeType} />;

  // Videos
  if (mimeType.startsWith("video/"))
    return <SimpleVideoPlayer url={url} fileName={file.name} />;

  // Audio
  if (mimeType.startsWith("audio/"))
    return <SimpleAudioPlayer url={url} fileName={file.name} />;

  // Código fuente (JS, Python, etc.)
  const codeMimePrefixes = [
    "text/",
    "application/javascript",
    "application/json",
    "application/xml",
    "application/typescript",
  ];
  const isCode =
    codeMimePrefixes.some((p) => mimeType.startsWith(p)) ||
    /\.(js|jsx|ts|tsx|py|java|c|cpp|cs|rb|go|rs|php|sql|sh|bash|md|json|yml|yaml|html|css)$/i.test(
      file.name,
    );
  if (isCode) return <SimpleSourceViewer file={file} />;

  // DOCX — rendered natively client-side
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    return <SimpleDocxViewer file={file} />;

  // XLSX / XLS — rendered natively client-side
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mimeType === "application/vnd.ms-excel"
  )
    return <SimpleXlsxViewer file={file} />;

  // Other Office documents (require a public URL)
  const officeMimeTypes = [
    "application/msword",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ];

  if (officeMimeTypes.includes(mimeType))
    return <SimpleOfficeViewer url={url} fileName={file.name} />;

  // Unknown
  return <SimpleUnknowViewer fileName={file.name} />;
};

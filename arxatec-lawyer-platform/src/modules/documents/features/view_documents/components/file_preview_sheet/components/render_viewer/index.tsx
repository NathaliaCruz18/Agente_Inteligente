import type { DocumentFile } from "@/types";
import {
  PdfViewer,
  ImageViewer,
  OfficeViewer,
  VideoPlayer,
  AudioPlayer,
  SourceViewer,
  UnknowViewer,
  DocumentViewer,
} from "..";
import { ARXATEC_DOC_MIME_TYPE } from "@/types";
import { type RichTextEditorRef } from "arxatec-ui";

interface Props {
  data: DocumentFile;
  id: string;
  editorRef?: React.RefObject<RichTextEditorRef | null>;
  onClose?: () => void;
}

export const RenderViewer: React.FC<Props> = ({
  id,
  data,
  editorRef,
  onClose,
}) => {
  const mimeType = data!.mime_type.toLowerCase();

  // Arxatec Documents (Tiptap)
  if (mimeType === ARXATEC_DOC_MIME_TYPE.toLowerCase())
    return (
      <DocumentViewer
        fileId={id}
        fileName={data.name}
        ref={editorRef}
        onClose={onClose}
      />
    );

  // PDF
  if (mimeType === "application/pdf")
    return <PdfViewer id={id!} fileName={data.name} />;

  // Images
  if (mimeType.startsWith("image/"))
    return <ImageViewer id={id} mimeType={mimeType} />;

  // Videos
  if (mimeType.startsWith("video/"))
    return <VideoPlayer id={id} fileName={data.name} />;

  // Audio
  if (mimeType.startsWith("audio/"))
    return <AudioPlayer id={id} fileName={data.name} />;

  // Office documents
  const officeMimeTypes = [
    "application/msword", // .doc
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    "application/vnd.ms-powerpoint", // .ppt
    "application/vnd.openxmlformats-officedocument.presentationml.presentation", // .pptx
    "application/vnd.ms-excel", // .xls
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  ];

  if (officeMimeTypes.includes(mimeType))
    return <OfficeViewer id={id!} fileName={data.name} mimeType={mimeType} />;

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
      data.name
    );
  if (isCode) return <SourceViewer id={id} data={data} />;

  // Unknown
  return <UnknowViewer id={id} data={data} />;
};

import React from "react";
import { PdfUrlViewer } from "../pdf_viewer";
import { ImageUrlViewer } from "../image_viewer";
import { OfficeUrlViewer } from "../office_viewer";
import { UnknownUrlViewer } from "../unknown_viewer";

interface Props {
  url: string;
  fileName: string;
}

const OFFICE_EXTENSIONS = ["doc", "docx", "ppt", "pptx", "xls", "xlsx"];
const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "svg",
  "bmp",
  "ico",
  "heic",
  "heif",
];

function getExtension(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    return pathname.split(".").pop()?.toLowerCase() ?? "";
  } catch {
    return url.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  }
}

export const RenderUrlViewer: React.FC<Props> = ({ url, fileName }) => {
  const ext = getExtension(url);

  if (ext === "pdf") return <PdfUrlViewer url={url} fileName={fileName} />;

  if (IMAGE_EXTENSIONS.includes(ext))
    return <ImageUrlViewer url={url} fileName={fileName} />;

  if (OFFICE_EXTENSIONS.includes(ext))
    return <OfficeUrlViewer url={url} ext={ext} />;

  return <UnknownUrlViewer fileName={fileName} />;
};

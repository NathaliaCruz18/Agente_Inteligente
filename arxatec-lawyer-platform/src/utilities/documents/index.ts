import { toast } from "sonner";
import { asBlob } from "html-docx-js-typescript";

import { inferMimeFromFileName } from "@/utilities/file_mime";

export function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);

  return `${Math.round(value)} ${units[i]}`;
}

export const handleDownload = async (url: string, fileName?: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName || "documento";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error(error);
    toast.error("Error al descargar el archivo");
  }
};

export function mimeFromFileName(name: string): string {
  return inferMimeFromFileName(name) ?? "application/octet-stream";
}

export const exportToWord = async (
  html: string,
  fileName: string,
  shouldDownload = true
): Promise<Blob> => {
  try {
    const sanitizedHtml = html
      .replace(/oklch\([^)]+\)/g, "#1a1a1a")
      .replace(/color-mix\([^)]+\)/g, "#666666");

    const wordStyles = `
      body {
        font-family: Calibri, Arial, sans-serif;
        font-size: 11pt;
        line-height: 1.5;
        color: #1a1a1a;
        margin: 0;
        padding: 0;
      }
      h1 { font-size: 20pt; font-weight: bold; color: #111111; margin-bottom: 12pt; margin-top: 0; }
      h2 { font-size: 16pt; font-weight: bold; color: #222222; margin-bottom: 10pt; margin-top: 0; }
      h3 { font-size: 13pt; font-weight: bold; color: #333333; margin-bottom: 8pt;  margin-top: 0; }
      h4 { font-size: 12pt; font-weight: bold; color: #444444; margin-bottom: 6pt;  margin-top: 0; }
      p  { margin-bottom: 8pt; margin-top: 0; }
      ul, ol { margin-left: 20pt; margin-bottom: 8pt; }
      li { margin-bottom: 3pt; }
      strong, b { font-weight: bold; }
      em, i     { font-style: italic; }
      u         { text-decoration: underline; }
      table { border-collapse: collapse; width: 100%; margin-bottom: 10pt; }
      th, td { border: 1px solid #cccccc; padding: 6pt; vertical-align: top; }
      th { background-color: #f2f2f2; font-weight: bold; }
      blockquote { border-left: 3px solid #cccccc; padding-left: 10pt; color: #555555; margin: 0 0 8pt 0; }
      code { font-family: Courier New, monospace; font-size: 10pt; background-color: #f4f4f4; }
      pre  { font-family: Courier New, monospace; font-size: 10pt; background-color: #f4f4f4; padding: 8pt; }
      a { color: #1155cc; text-decoration: underline; }
    `;

    const content = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>${wordStyles}</style>
  </head>
  <body>${sanitizedHtml}</body>
</html>`;

    const blob = (await asBlob(content, {
      orientation: "portrait",
      margins: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
    })) as Blob;

    if (shouldDownload) {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName || "documento"}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }

    return blob;
  } catch (error) {
    console.error("Error al exportar a Word:", error);
    throw error;
  }
};

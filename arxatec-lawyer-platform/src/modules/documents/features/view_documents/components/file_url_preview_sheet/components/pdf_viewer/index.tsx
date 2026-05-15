import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import React, { useState, useEffect, useMemo } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { handleDownload } from "../../../../utilities";
import { StatusMessage } from "arxatec-ui";
import { Button, Separator, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  url: string;
  fileName: string;
}

export const PdfUrlViewer: React.FC<Props> = ({ url, fileName }) => {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState(0);

  useEffect(() => {
    setNumPages(0);
    setPageNumber(1);
    setError(null);
    setKey((prev) => prev + 1);
  }, [url]);

  const options = useMemo(
    () => ({
      cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
    }),
    [],
  );

  if (error)
    return (
      <div className="p-6 h-full">
        <StatusMessage
          title="Error al cargar el documento"
          icon={FileText}
          description="No se pudo cargar el PDF. Verifica que la URL sea válida."
          classNameCard="w-full h-full flex-col items-center justify-center"
          classNameIconCard="mx-auto"
          classNameDescription="text-center w-full max-w-sm"
          classNameTitle="text-center w-full"
        />
      </div>
    );

  return (
    <div className="flex flex-col h-full w-full bg-background">
      <div className="flex items-center justify-between p-4 bg-card border-b border-border shadow-sm">
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => setScale((prev) => Math.max(prev - 0.2, 0.5))}
                disabled={scale <= 0.5}
                variant="ghost"
                size="icon"
                aria-label="Reducir zoom"
              >
                <ZoomOut className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reducir zoom</TooltipContent>
          </Tooltip>
          <span className="text-sm font-medium text-foreground">
            {Math.round(scale * 100)}%
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => setScale((prev) => Math.min(prev + 0.2, 3.0))}
                disabled={scale >= 3.0}
                variant="ghost"
                size="icon"
                aria-label="Aumentar zoom"
              >
                <ZoomIn className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Aumentar zoom</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber <= 1}
                variant="ghost"
                size="icon"
                aria-label="Página anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Página anterior</TooltipContent>
          </Tooltip>
          <span className="text-sm font-medium text-foreground">
            Página {pageNumber} de {numPages}
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() =>
                  setPageNumber((prev) => Math.min(prev + 1, numPages))
                }
                disabled={pageNumber >= numPages}
                variant="ghost"
                size="icon"
                aria-label="Página siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Página siguiente</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-8!" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => handleDownload(url, fileName)}
                variant="ghost"
                size="icon"
                aria-label="Descargar PDF"
              >
                <Download className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Descargar PDF</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 flex justify-center bg-accent">
        <Document
          key={key}
          file={url}
          onLoadSuccess={({ numPages }) => {
            setNumPages(numPages);
            setError(null);
          }}
          onLoadError={() => setError("Error al cargar el PDF")}
          loading={
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          }
          options={options}
        >
          {numPages > 0 && (
            <Page
              pageNumber={pageNumber}
              scale={scale}
              renderTextLayer
              renderAnnotationLayer
              loading={
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="size-8 animate-spin text-primary" />
                </div>
              }
            />
          )}
        </Document>
      </div>
    </div>
  );
};

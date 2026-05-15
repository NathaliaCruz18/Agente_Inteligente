import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import React, { useState, useEffect } from "react";
import { pdfjs } from "react-pdf";
import {
  ErrorState,
  Toolbar,
  Content,
  ErrorBoundary,
} from "../../../file_preview_sheet/components/pdf_viewer/components";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  url: string;
  fileName?: string;
}

export const SimplePdfViewer: React.FC<Props> = ({ url, fileName }) => {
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

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setError(null);
  };

  const onDocumentLoadError = (error: Error) => {
    console.error("Error loading PDF:", error);
    setError("Error al cargar el documento PDF");
  };

  const handlePreviousPage = () =>
    setPageNumber((prev) => Math.max(prev - 1, 1));

  const handleNextPage = () =>
    setPageNumber((prev) => Math.min(prev + 1, numPages));

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.2, 3.0));

  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.5));

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "document.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (error) return <ErrorState />;

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-full w-full bg-background">
        <Toolbar
          scale={scale}
          pageNumber={pageNumber}
          numPages={numPages}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onPrevPage={handlePreviousPage}
          onNextPage={handleNextPage}
          onDownload={handleDownload}
        />
        <Content
          url={url}
          remountKey={key}
          pageNumber={pageNumber}
          scale={scale}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          numPages={numPages}
        />
      </div>
    </ErrorBoundary>
  );
};

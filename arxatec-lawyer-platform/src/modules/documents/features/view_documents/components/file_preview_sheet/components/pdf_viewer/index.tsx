import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import React, { useState, useEffect } from "react";
import { pdfjs } from "react-pdf";
import { getFileURL } from "../../../../services";
import { useQuery } from "@tanstack/react-query";
import { handleDownload } from "../../../../utilities";
import { toast } from "sonner";
import {
  ErrorState,
  LoadingState,
  Toolbar,
  Content,
  ErrorBoundary,
} from "./components";
import { useDocumentsParams } from "@/modules/documents/hooks";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  id: string;
  fileName?: string;
  fileUrl?: string | null;
}

export const PdfViewer: React.FC<Props> = ({ id, fileName, fileUrl }) => {
  const { workspaceId } = useDocumentsParams();

  // Comprobamos si `fileUrl` fue proveído en las props (incluso si es null).
  // Si es estrictamente undefined, significa que el componente está funcionando en modo "documentos normales" y debe hacer el fetch.
  const shouldFetch = fileUrl === undefined;

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["file-preview", id],
    queryFn: async () => getFileURL(workspaceId!, id),
    enabled: !!id && shouldFetch,
  });

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState(0);

  // Usa la url de las props (si fue proveída), o de lo contrario usa la de react-query
  const url = fileUrl !== undefined ? fileUrl : data;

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

  const handleDownloadFile = async () => {
    try {
      const downloadUrl =
        fileUrl !== undefined ? fileUrl : (await refetch()).data;
      if (!downloadUrl) return;
      handleDownload(downloadUrl, fileName);
    } catch (error) {
      console.error(error);
      toast.error("Error al descargar el archivo");
    }
  };

  // Ajustamos los validadores usando `shouldFetch`
  if (shouldFetch && isPending) return <LoadingState />;
  if (shouldFetch && (isError || error)) return <ErrorState />;
  if (!url) return <ErrorState />;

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
          onDownload={handleDownloadFile}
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

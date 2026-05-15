import "@cyntler/react-doc-viewer/dist/index.css";
import React, { useState, useEffect } from "react";
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { getFileURL } from "../../../../services";
import { useQuery } from "@tanstack/react-query";
import { handleDownload } from "../../../../utilities";
import { toast } from "sonner";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { LoadingState, ErrorState } from "../pdf_viewer/components";
import { Toolbar } from "./components";

interface Props {
  id: string;
  fileName?: string;
  mimeType?: string;
}

export const OfficeViewer: React.FC<Props> = ({ id, fileName, mimeType }) => {
  const { workspaceId } = useDocumentsParams();

  const {
    data: url,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["file-preview", id],
    queryFn: async () => getFileURL(workspaceId!, id),
    enabled: !!id,
  });

  const [key, setKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setKey((prev) => prev + 1);
  }, [url]);

  const handleDownloadFile = async () => {
    try {
      const { data: url } = await refetch();
      if (!url) return;
      handleDownload(url, fileName);
    } catch (error) {
      console.error(error);
      toast.error("Error al descargar el archivo");
    }
  };

  if (isPending) return <LoadingState />;
  if (isError || error) return <ErrorState />;
  if (!url) return <ErrorState />;

  // Extract the extension from the file name or the mime type
  const getFileExtension = (): string => {
    if (fileName) {
      const ext = fileName.split(".").pop()?.toLowerCase();
      if (ext) return ext;
    }
    if (mimeType) {
      const mimeToExt: Record<string, string> = {
        "application/msword": "doc",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          "docx",
        "application/vnd.ms-powerpoint": "ppt",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation":
          "pptx",
        "application/vnd.ms-excel": "xls",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
          "xlsx",
      };
      return mimeToExt[mimeType] || "";
    }
    return "";
  };

  const fileType = getFileExtension();
  // Using the uri directly - Office Online Viewer makes requests from its servers
  // so CORS should not be a problem
  const docs = [{ uri: url, fileType }];

  return (
    <div className="flex flex-col h-full w-full bg-background" key={key}>
      <Toolbar onDownload={handleDownloadFile} />
      <div className="flex-1 overflow-hidden h-full">
        <DocViewer
          documents={docs}
          prefetchMethod="GET"
          language="es"
          pluginRenderers={DocViewerRenderers}
          config={{
            loadingRenderer: {
              overrideComponent: () => <h5>Loading...</h5>,
              showLoadingTimeout: 1000,
            },
            header: {
              disableHeader: true,
              disableFileName: true,
              retainURLParams: true,
            },
          }}
          theme={{
            primary: "#fff",
            secondary: "#ffffff",
            tertiary: "#fff",
            textPrimary: "#ffffff",
            textSecondary: "#fff",
            textTertiary: "#fff",
            disableThemeScrollbar: false,
          }}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
};

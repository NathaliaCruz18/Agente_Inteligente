import "@cyntler/react-doc-viewer/dist/index.css";
import React from "react";
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";

interface Props {
  url: string;
  ext: string;
}

export const OfficeUrlViewer: React.FC<Props> = ({ url, ext }) => {
  return (
    <div className="flex flex-col h-full w-full bg-background">
      <div className="flex-1 overflow-hidden h-full">
        <DocViewer
          documents={[{ uri: url, fileType: ext }]}
          prefetchMethod="GET"
          language="es"
          pluginRenderers={DocViewerRenderers}
          config={{
            loadingRenderer: {
              overrideComponent: () => (
                <div className="flex items-center justify-center h-full w-full">
                  <p className="text-sm text-muted-foreground">Cargando...</p>
                </div>
              ),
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

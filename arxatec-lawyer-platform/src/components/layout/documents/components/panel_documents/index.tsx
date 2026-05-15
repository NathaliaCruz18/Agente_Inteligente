import { cn } from "@/utilities";
import { type View } from "../../../../../modules/documents/features/view_documents/types";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "arxatec-ui";
import { PanelContent } from "..";

interface Props {
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  view: View;
  setView: (view: View) => void;
  width: number;
}

export const PanelDocuments: React.FC<Props> = ({
  panelOpen,
  setPanelOpen,
  view,
  setView,
  width,
}) => {
  const isMobile = width < 1280;

  if (isMobile) {
    return (
      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <SheetContent
          side="left"
          className="w-80 max-w-xs p-0 [&>button]:hidden"
        >
          <SheetTitle className="sr-only">Panel de documentos</SheetTitle>
          <SheetDescription className="sr-only">
            Panel lateral para navegar entre las diferentes vistas de documentos
          </SheetDescription>
          <PanelContent
            view={view}
            setView={setView}
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className={cn(
        "w-80 max-w-xs flex-none border-r border-muted bg-card fixed top-0 h-screen transition-all duration-300 z-50",
        panelOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <PanelContent
        view={view}
        setView={setView}
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
      />
    </div>
  );
};

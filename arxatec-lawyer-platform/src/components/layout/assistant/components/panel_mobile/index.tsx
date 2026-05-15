import { Sheet, SheetContent, SheetTitle, SheetDescription } from "arxatec-ui";
import { PanelContent } from "../panel_content";

export const PanelMobile: React.FC<{
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}> = ({ panelOpen, setPanelOpen }) => {
  return (
    <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
      <SheetContent side="left" className="w-80 max-w-xs p-0 [&>button]:hidden">
        <SheetTitle className="sr-only">Panel del asistente</SheetTitle>
        <SheetDescription className="sr-only">
          Panel lateral para navegar entre las diferentes opciones del asistente
        </SheetDescription>
        <PanelContent panelOpen={panelOpen} setPanelOpen={setPanelOpen} />
      </SheetContent>
    </Sheet>
  );
};

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "arxatec-ui";
import { cn } from "@/utilities";
import { PanelContent } from "../panel_content";

interface Props {
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  pathname: string;
  width: number;
  onOpenCreateContact: () => void;
}

export const PanelContacts: React.FC<Props> = ({
  panelOpen,
  setPanelOpen,
  pathname,
  width,
  onOpenCreateContact,
}) => {
  const isMobile = width < 1280;

  if (isMobile) {
    return (
      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <SheetContent
          side="left"
          className="w-80 max-w-xs p-0 [&>button]:hidden"
        >
          <SheetTitle className="sr-only">Panel de contactos</SheetTitle>
          <SheetDescription className="sr-only">
            Panel lateral para navegar en la sección de contactos
          </SheetDescription>
          <PanelContent
            pathname={pathname}
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            onOpenCreateContact={onOpenCreateContact}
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
        pathname={pathname}
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        onOpenCreateContact={onOpenCreateContact}
      />
    </div>
  );
};

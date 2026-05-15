import { cn } from "@/utilities";
import { PanelContent } from "../panel_content";

export const PanelDesktop: React.FC<{
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}> = ({ panelOpen, setPanelOpen }) => {
  return (
    <div
      className={cn(
        "w-80 max-w-xs flex-none border-r border-muted bg-card fixed top-0 h-screen transition-all duration-300 z-10",
        panelOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <PanelContent panelOpen={panelOpen} setPanelOpen={setPanelOpen} />
    </div>
  );
};

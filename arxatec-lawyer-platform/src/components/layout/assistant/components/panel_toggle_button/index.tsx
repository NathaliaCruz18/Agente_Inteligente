import { Button } from "arxatec-ui";
import { cn } from "@/utilities";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

interface Props {
  isMobile: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  panelOpen: boolean;
}
export const PanelToggleButton: React.FC<Props> = ({
  isMobile,
  setPanelOpen,
  panelOpen,
}) => {
  return (
    <div
      className={cn(
        "relative",
        isMobile
          ? "px-2 pt-2 sm:absolute sm:top-0 sm:left-0 sm:z-50 block"
          : "px-2 pt-2 absolute top-0 left-0 z-50 hidden"
      )}
    >
      <Button
        variant="secondary"
        className={cn(
          "mb-4 size-7 items-center justify-center",
          isMobile ? "flex xl:hidden" : ""
        )}
        onClick={() => setPanelOpen(!panelOpen)}
      >
        {!panelOpen ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelLeftClose className="size-4" />
        )}
      </Button>
    </div>
  );
};

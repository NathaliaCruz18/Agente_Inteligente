import { Button } from "arxatec-ui";
import { cn } from "@/utilities";
import { PanelRightClose } from "lucide-react";
import { Outlet } from "react-router-dom";

interface Props {
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  width: number;
}

export const MainArea: React.FC<Props> = ({
  panelOpen,
  setPanelOpen,
  width,
}) => {
  return (
    <div
      className={cn(
        panelOpen && width >= 1280 ? "pl-80" : "pl-0",
        "transition-all duration-300"
      )}
    >
      <div className="p-4">
        <Button
          variant="secondary"
          className="mb-4 flex xl:hidden size-7 items-center justify-center"
          onClick={() => setPanelOpen(!panelOpen)}
        >
          <PanelRightClose className="size-4" />
        </Button>
        <Outlet />
      </div>
    </div>
  );
};

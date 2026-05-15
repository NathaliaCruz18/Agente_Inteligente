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
        "flex min-h-0 flex-1 flex-col transition-all duration-300"
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col p-4">
        <Button
          variant="secondary"
          size="sm"
          className="mb-4 flex xl:hidden size-7 items-center justify-center "
          onClick={() => setPanelOpen(!panelOpen)}
        >
          <PanelRightClose className="size-4" />
        </Button>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

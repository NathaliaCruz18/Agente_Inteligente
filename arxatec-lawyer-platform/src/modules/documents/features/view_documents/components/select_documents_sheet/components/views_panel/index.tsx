import { Button } from "arxatec-ui";
import { cn } from "@/utilities";
import { SIDEBAR_VIEWS } from "../../../../types";
import {
  getModuleDisplayIcon,
  getModuleDisplayName,
} from "../../../../utilities";
import { useSelectDocumentsContext } from "../../context";

export const ViewsPanel = () => {
  const { view, setView } = useSelectDocumentsContext();

  return (
    <nav className="flex flex-col text-sm px-2 py-2">
      {SIDEBAR_VIEWS.map((viewValue) => {
        const Icon = getModuleDisplayIcon(viewValue);
        const name = getModuleDisplayName(viewValue);
        const active = view === viewValue;
        return (
          <Button
            key={viewValue}
            type="button"
            variant={active ? "secondary" : "ghost"}
            className={cn("w-full justify-start", active && "font-medium")}
            size="sm"
            onClick={() => setView(viewValue)}
          >
            <Icon className="size-4 mr-2" />
            {name}
          </Button>
        );
      })}
    </nav>
  );
};

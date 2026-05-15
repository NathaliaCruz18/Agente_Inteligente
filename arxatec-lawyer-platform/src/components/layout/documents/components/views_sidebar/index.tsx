import { Button } from "arxatec-ui";
import { AddNew } from "@/modules/documents/features/view_documents/components";
import {
  SIDEBAR_VIEWS,
  type View,
} from "@/modules/documents/features/view_documents/types";
import {
  getDocumentRoute,
  getModuleDisplayIcon,
  getModuleDisplayName,
} from "@/modules/documents/features/view_documents/utilities";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { PanelLeftClose } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Props {
  view: View;
  setView: (view: View) => void;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}
export const ViewsSidebar: React.FC<Props> = ({
  view,
  setView,
  panelOpen,
  setPanelOpen,
}) => {
  const navigate = useNavigate();
  const { workspaceId } = useDocumentsParams();

  const handleViewChange = (newView: View) => {
    setView(newView);
    navigate(getDocumentRoute(workspaceId!, newView));
  };
  return (
    <div className="p-2">
      <Button
        variant="secondary"
        className=" mb-4 flex xl:hidden size-7 items-center justify-center"
        onClick={() => setPanelOpen(!panelOpen)}
      >
        <PanelLeftClose className="size-4" />
      </Button>
      <div className="mb-2">
        <AddNew />
      </div>
      {SIDEBAR_VIEWS.map((viewValue) => {
        const Icon = getModuleDisplayIcon(viewValue);
        const name = getModuleDisplayName(viewValue);
        return (
          <Button
            key={viewValue}
            variant={view === viewValue ? "secondary" : "ghost"}
            onClick={() => handleViewChange(viewValue)}
            className="w-full justify-start font-normal "
            size="sm"
          >
            <Icon className="size-4 mr-2" />
            {name}
          </Button>
        );
      })}
    </div>
  );
};

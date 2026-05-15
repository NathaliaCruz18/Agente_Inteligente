import { StorageQuota } from "../../../../../modules/documents/features/view_documents/components";
import { type View } from "../../../../../modules/documents/features/view_documents/types";
import { ScrollArea, Separator } from "arxatec-ui";
import { CloudAccounts, ViewsSidebar } from "..";

export const PanelContent: React.FC<{
  view: View;
  setView: (view: View) => void;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}> = ({ view, setView, panelOpen, setPanelOpen }) => {
  return (
    <div className="flex flex-col h-full ">
      <ScrollArea className="flex-1 min-h-0">
        <ViewsSidebar
          view={view}
          setView={setView}
          panelOpen={panelOpen}
          setPanelOpen={setPanelOpen}
        />
        <Separator />
        <CloudAccounts />
      </ScrollArea>
      <div className="shrink-0 p-2 pt-0">
        <StorageQuota />
      </div>
    </div>
  );
};

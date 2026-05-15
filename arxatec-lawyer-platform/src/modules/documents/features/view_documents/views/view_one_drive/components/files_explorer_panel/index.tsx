import {
  ConnectedOneDriveAccountBar,
  FolderBreadcrumb,
  SelectionBar,
  FileExplorer,
} from "..";
import { Button } from "arxatec-ui";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useDocumentsPanelContext } from "../../../../context";

export const FilesExplorerPanel = () => {
  const { togglePanel, panelOpen } = useDocumentsPanelContext();

  return (
    <div>
      <div className="flex flex-col gap-2 px-4 py-4 xl:py-2">
        <Button
          variant="secondary"
          size="icon"
          className="size-7 xl:hidden"
          onClick={togglePanel}
        >
          {!panelOpen ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
        <FolderBreadcrumb />
      </div>
      <div className="px-4">
        <SelectionBar />
        <FileExplorer />
        <ConnectedOneDriveAccountBar />
      </div>
    </div>
  );
};

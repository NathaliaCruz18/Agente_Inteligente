import { SelectFileExplorer } from "../select_file_explorer";
import { SelectFolderBreadcrumb } from "../select_folder_breadcrumb";
import { SelectSelectionBar } from "../select_selection_bar";

export const SelectExplorerPanel = () => {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
      <div className="shrink-0 border-border border-b px-4 py-2">
        <SelectFolderBreadcrumb />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-4">
        <SelectSelectionBar />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <SelectFileExplorer />
        </div>
      </div>
    </div>
  );
};

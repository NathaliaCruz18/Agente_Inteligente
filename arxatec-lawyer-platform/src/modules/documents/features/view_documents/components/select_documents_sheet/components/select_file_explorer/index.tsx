import { useEffect } from "react";
import { AsyncBoundary, StatusMessage } from "arxatec-ui";
import { CloudOff } from "lucide-react";
import { VIEW } from "../../../../types";
import type { GetFolderResponse } from "../../../../types";
import type { GoogleDriveItem } from "../../../../views/view_google_drive/services";
import type { OneDriveItem } from "../../../../views/view_one_drive/services";
import { useSelectDocumentsContext } from "../../context";
import { SelectEmptyState } from "../select_empty_state";
import { SelectErrorState } from "../select_error_state";
import { SelectExplorerGoogleDrive } from "../select_explorer_google_drive";
import { SelectExplorerOneDrive } from "../select_explorer_one_drive";
import { SelectExplorerWorkspace } from "../select_explorer_workspace";
import { SelectLoadingState } from "../select_loading_state";

export const SelectFileExplorer = () => {
  const {
    view,
    data,
    isPending,
    isError,
    setFolders,
    setFolderId,
    selectedItems,
    toggleItemSelection,
    clearSelection,
    googleAccountId,
    microsoftAccountId,
  } = useSelectDocumentsContext();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearSelection();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [clearSelection]);

  if (view === VIEW.GOOGLE_DRIVE && !googleAccountId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <StatusMessage
          title="Selecciona una cuenta"
          description="Elige una cuenta de Google Drive en el panel lateral para ver los archivos."
          icon={CloudOff}
          classNameCard="w-full flex-col items-center justify-center h-full"
          classNameIconCard="mx-auto"
          classNameDescription="text-center w-full"
          classNameTitle="text-center w-full"
        />
      </div>
    );
  }

  if (view === VIEW.ONE_DRIVE && !microsoftAccountId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <StatusMessage
          title="Selecciona una cuenta"
          description="Elige una cuenta de OneDrive en el panel lateral para ver los archivos."
          icon={CloudOff}
          classNameCard="w-full flex-col items-center justify-center h-full"
          classNameIconCard="mx-auto"
          classNameDescription="text-center w-full"
          classNameTitle="text-center w-full"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AsyncBoundary
        isError={isError}
        isLoading={isPending}
        data={data}
        LoadingComponent={
          <div className="flex min-h-0 flex-1 flex-col">
            <SelectLoadingState />
          </div>
        }
        ErrorComponent={
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
            <SelectErrorState />
          </div>
        }
        EmptyComponent={
          <div className="flex min-h-0 flex-1 flex-col">
            <SelectEmptyState
              title="Sin datos"
              description="No se pudo cargar el contenido."
            />
          </div>
        }
      >
        {(payload) => {
          if (view === VIEW.GOOGLE_DRIVE) {
            return (
              <SelectExplorerGoogleDrive
                folders={(payload as { folders: GoogleDriveItem[] }).folders}
                files={(payload as { files: GoogleDriveItem[] }).files}
                selectedItems={selectedItems}
                toggleItemSelection={toggleItemSelection}
                setFolders={setFolders}
                setFolderId={setFolderId}
              />
            );
          }
          if (view === VIEW.ONE_DRIVE) {
            return (
              <SelectExplorerOneDrive
                folders={(payload as { folders: OneDriveItem[] }).folders}
                files={(payload as { files: OneDriveItem[] }).files}
                selectedItems={selectedItems}
                toggleItemSelection={toggleItemSelection}
                setFolders={setFolders}
                setFolderId={setFolderId}
              />
            );
          }
          const ws = payload as GetFolderResponse;
          return (
            <SelectExplorerWorkspace
              folders={ws.folders}
              files={ws.files}
              selectedItems={selectedItems}
              toggleItemSelection={toggleItemSelection}
              setFolders={setFolders}
              setFolderId={setFolderId}
            />
          );
        }}
      </AsyncBoundary>
    </div>
  );
};

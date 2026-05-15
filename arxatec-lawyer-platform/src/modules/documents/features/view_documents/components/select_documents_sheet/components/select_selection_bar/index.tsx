import { Button, Input } from "arxatec-ui";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { Search, X } from "lucide-react";
import { useSelectDocumentsContext } from "../../context";
import { VIEW } from "../../../../types";
import type { GetFolderResponse } from "../../../../types";
import type { GoogleDriveItem } from "../../../../views/view_google_drive/services";
import type { OneDriveItem } from "../../../../views/view_one_drive/services";
import type { SelectedDocumentItem } from "../../context/types";

function resolveItemNames(
  selectedItems: SelectedDocumentItem[],
  view: string,
  data: unknown
): (SelectedDocumentItem & { name: string })[] {
  if (!data) {
    return selectedItems.map((s) => ({ ...s, name: s.id }));
  }

  if (view === VIEW.GOOGLE_DRIVE) {
    const d = data as { folders: GoogleDriveItem[]; files: GoogleDriveItem[] };
    const allItems = [...d.folders, ...d.files];
    return selectedItems.map((s) => {
      const found = allItems.find((it) => it.id === s.id);
      return { ...s, name: found?.name ?? s.id };
    });
  }

  if (view === VIEW.ONE_DRIVE) {
    const d = data as { folders: OneDriveItem[]; files: OneDriveItem[] };
    const allItems = [...d.folders, ...d.files];
    return selectedItems.map((s) => {
      const found = allItems.find((it) => it.id === s.id);
      return { ...s, name: found?.name ?? s.id };
    });
  }

  const d = data as GetFolderResponse;
  const allFolders = d.folders ?? [];
  const allFiles = d.files ?? [];
  return selectedItems.map((s) => {
    if (s.kind === "folder") {
      const found = allFolders.find((f) => f.id === s.id);
      return { ...s, name: found?.name ?? s.id };
    }
    const found = allFiles.find((f) => f.id === s.id);
    return { ...s, name: found?.name ?? s.id };
  });
}

export const SelectSelectionBar = () => {
  const {
    search,
    handleSearch,
    selectedItems,
    clearSelection,
    view,
    googleAccountId,
    microsoftAccountId,
    targetFolderId,
    onImportSuccess,
    onRequestClose,
    data,
    startImport,
  } = useSelectDocumentsContext();
  const { workspaceId } = useDocumentsParams();

  const cloudAccountMissing =
    (view === VIEW.GOOGLE_DRIVE && !googleAccountId) ||
    (view === VIEW.ONE_DRIVE && !microsoftAccountId);

  const folderCount = selectedItems.filter((s) => s.kind === "folder").length;
  const fileCount = selectedItems.filter((s) => s.kind === "file").length;
  const selectionCount = selectedItems.length;

  const handleConfirmImport = () => {
    if (!workspaceId || !targetFolderId || cloudAccountMissing) return;
    if (selectionCount === 0) return;

    const named = resolveItemNames(selectedItems, view, data);

    onRequestClose();

    startImport(named, {
      workspaceId,
      view,
      targetFolderId,
      googleAccountId,
      microsoftAccountId,
      onImportSuccess,
    });
  };

  if (selectionCount > 0) {
    return (
      <div className="bg-accent flex flex-wrap items-center justify-between rounded-md gap-2 text-foreground text-sm p-2 sm:p-0.5">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            className="size-7"
            variant="ghost"
            size="icon"
            onClick={clearSelection}
          >
            <X className="size-4" />
          </Button>
          {selectionCount} seleccionados
          {folderCount > 0 ? (
            <span className="text-muted-foreground">
              ({fileCount} archivo{fileCount === 1 ? "" : "s"}, {folderCount}{" "}
              carpeta{folderCount === 1 ? "" : "s"})
            </span>
          ) : null}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!targetFolderId || cloudAccountMissing}
          onClick={handleConfirmImport}
        >
          Importar selección
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="w-full flex items-center relative flex-1">
        <Search className="absolute top-0 bottom-0 left-2 size-4 text-muted-foreground my-auto" />
        <Input
          size="sm"
          className="w-full pl-7"
          placeholder="Buscar en documentos"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>
    </div>
  );
};

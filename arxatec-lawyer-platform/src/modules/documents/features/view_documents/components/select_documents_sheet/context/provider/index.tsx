import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Box } from "@air/react-drag-to-select";
import { FileType } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useCloudAccounts } from "@/components/layout/documents/hooks";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { getFolder, getFolderArchived } from "../../../../services";
import { VIEW, type View, type GetFolderResponse } from "../../../../types";
import { getModuleDisplayName } from "../../../../utilities";
import { listGoogleDriveFiles } from "../../../../views/view_google_drive/services";
import { listOneDriveFiles } from "../../../../views/view_one_drive/services";
import { SelectDocumentsContext } from "../context";
import type {
  FoldersBreadcrumb,
  SelectedDocumentItem,
  SelectDocumentsContextValue,
  SelectableDocumentKind,
} from "../types";
import type { ImportedFileResult } from "../../services";
import type { ImportingItem, StartImportParams } from "../../hooks/use_import_queue";

interface Props {
  children: ReactNode;
  dialogOpen: boolean;
  targetFolderId: string;
  onImportSuccess?: (imported: ImportedFileResult[]) => void;
  onRequestClose: () => void;
  importingItems: ImportingItem[];
  startImport: (
    items: (SelectedDocumentItem & { name: string })[],
    params: StartImportParams,
  ) => void;
}

export const SelectDocumentsProvider: React.FC<Props> = ({
  children,
  dialogOpen,
  targetFolderId,
  onImportSuccess,
  onRequestClose,
  importingItems,
  startImport,
}) => {
  const { workspaceId } = useDocumentsParams();
  const { googleDriveAccount, microsoftDriveAccount } = useCloudAccounts();

  const [view, setViewState] = useState<View>(VIEW.UNIT);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [folders, setFolders] = useState<FoldersBreadcrumb>([
    { name: getModuleDisplayName(VIEW.UNIT), id: null },
  ]);
  const [search, setSearch] = useState("");
  const [googleAccountId, setGoogleAccountId] = useState<string | undefined>();
  const [microsoftAccountId, setMicrosoftAccountId] = useState<
    string | undefined
  >();
  const [selectedItems, setSelectedItems] = useState<SelectedDocumentItem[]>([]);
  const selectableRef = useRef<HTMLDivElement | null>(null);

  const searchTrimmed = search.trim();

  const handleDragSelection = useCallback((box: Box) => {
    if (!selectableRef.current) return;
    const selectableElements = selectableRef.current.querySelectorAll(
      "[data-selectable-id][data-selectable-type]",
    );
    const picked: SelectedDocumentItem[] = [];
    selectableElements.forEach((element) => {
      const type = element.getAttribute("data-selectable-type");
      if (type !== FileType.FILE && type !== FileType.FOLDER) return;
      const rect = element.getBoundingClientRect();
      const intersects =
        box.left < rect.right &&
        box.left + box.width > rect.left &&
        box.top < rect.bottom &&
        box.top + box.height > rect.top;
      if (intersects) {
        const id = element.getAttribute("data-selectable-id");
        if (!id) return;
        const kind: SelectableDocumentKind =
          type === FileType.FOLDER ? "folder" : "file";
        picked.push({ id, kind });
      }
    });
    const seen = new Set<string>();
    const unique: SelectedDocumentItem[] = [];
    for (const item of picked) {
      const key = `${item.kind}:${item.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
    }
    setSelectedItems(unique);
  }, []);

  const setView = useCallback((next: View) => {
    setViewState(next);
    setFolderId(null);
    setFolders([{ name: getModuleDisplayName(next), id: null }]);
    setSelectedItems([]);
    setSearch("");
  }, []);

  const handleSearch = useCallback((value: string) => {
    setSearch((prev) => (value === prev ? prev : value));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedItems([]);
  }, []);

  const toggleItemSelection = useCallback(
    (id: string, kind: SelectableDocumentKind, event: React.MouseEvent) => {
      if (event.detail > 1) return;
      const multi = event.ctrlKey || event.metaKey || event.shiftKey;
      setSelectedItems((prev) => {
        const matches = (item: SelectedDocumentItem) =>
          item.id === id && item.kind === kind;
        if (multi) {
          return prev.some(matches)
            ? prev.filter((item) => !matches(item))
            : [...prev, { id, kind }];
        }
        if (prev.some(matches)) {
          return prev.filter((item) => !matches(item));
        }
        return [...prev, { id, kind }];
      });
    },
    [],
  );

  useEffect(() => {
    if (!dialogOpen) {
      setSelectedItems([]);
    }
  }, [dialogOpen]);

  useEffect(() => {
    if (view === VIEW.GOOGLE_DRIVE && !googleAccountId && googleDriveAccount?.[0]) {
      setGoogleAccountId(googleDriveAccount[0].google_account_id);
    }
  }, [view, googleAccountId, googleDriveAccount]);

  useEffect(() => {
    if (
      view === VIEW.ONE_DRIVE &&
      !microsoftAccountId &&
      microsoftDriveAccount?.[0]
    ) {
      setMicrosoftAccountId(microsoftDriveAccount[0].microsoft_account_id);
    }
  }, [view, microsoftAccountId, microsoftDriveAccount]);

  useEffect(() => {
    setSelectedItems([]);
  }, [view, folderId]);

  const cloudQueryEnabled =
    view === VIEW.GOOGLE_DRIVE
      ? !!googleAccountId
      : view === VIEW.ONE_DRIVE
        ? !!microsoftAccountId
        : true;

  const { data, isPending, isError } = useQuery({
    queryKey: [
      "select-documents-dialog",
      workspaceId,
      view,
      folderId,
      searchTrimmed,
      googleAccountId,
      microsoftAccountId,
    ],
    queryFn: async () => {
      if (!workspaceId) throw new Error("workspaceId requerido");
      if (view === VIEW.TRASH) {
        return getFolderArchived(
          workspaceId,
          folderId,
          searchTrimmed || undefined,
          undefined,
          undefined,
        );
      }
      if (view === VIEW.GOOGLE_DRIVE) {
        return listGoogleDriveFiles(
          workspaceId,
          folderId,
          undefined,
          googleAccountId,
          searchTrimmed || undefined,
        );
      }
      if (view === VIEW.ONE_DRIVE) {
        return listOneDriveFiles(
          workspaceId,
          folderId,
          undefined,
          microsoftAccountId,
          searchTrimmed || undefined,
        );
      }
      return getFolder(
        workspaceId,
        view,
        folderId,
        searchTrimmed || undefined,
        undefined,
        undefined,
      );
    },
    enabled: !!workspaceId && cloudQueryEnabled && dialogOpen,
  });

  useEffect(() => {
    if (!data || !dialogOpen) return;
    if (!("folder" in data)) return;
    const payload = data as GetFolderResponse;
    const rootName = getModuleDisplayName(view);
    if (!folderId) {
      setFolders((prev) => {
        if (
          prev.length === 1 &&
          prev[0].id === null &&
          prev[0].name === rootName
        ) {
          return prev;
        }
        return [{ name: rootName, id: null }];
      });
      return;
    }
    const current = payload.folder;
    if (current) {
      setFolders((prev) => {
        const last = prev[prev.length - 1];
        if (last?.id === current.id) return prev;
        return [
          { name: rootName, id: null },
          { name: current.name, id: current.id },
        ];
      });
    }
  }, [data, dialogOpen, folderId, view]);

  const value: SelectDocumentsContextValue = useMemo(
    () => ({
      view,
      setView,
      folderId,
      setFolderId,
      folders,
      setFolders,
      search,
      handleSearch,
      googleAccountId,
      setGoogleAccountId,
      microsoftAccountId,
      setMicrosoftAccountId,
      selectedItems,
      setSelectedItems,
      toggleItemSelection,
      clearSelection,
      selectableRef,
      handleDragSelection,
      data,
      isPending,
      isError,
      targetFolderId,
      onImportSuccess,
      onRequestClose,
      importingItems,
      startImport,
    }),
    [
      view,
      setView,
      folderId,
      folders,
      search,
      handleSearch,
      googleAccountId,
      microsoftAccountId,
      selectedItems,
      toggleItemSelection,
      clearSelection,
      handleDragSelection,
      data,
      isPending,
      isError,
      setFolderId,
      setFolders,
      setGoogleAccountId,
      setMicrosoftAccountId,
      setSelectedItems,
      targetFolderId,
      onImportSuccess,
      onRequestClose,
      importingItems,
      startImport,
    ],
  );

  return (
    <SelectDocumentsContext.Provider value={value}>
      {children}
    </SelectDocumentsContext.Provider>
  );
};

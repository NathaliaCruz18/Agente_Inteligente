import type { RefObject } from "react";
import type { Box } from "@air/react-drag-to-select";
import type { GetFolderResponse, View } from "../../../../types";
import type { GoogleDriveListResponse } from "../../../../views/view_google_drive/services";
import type { OneDriveListResponse } from "../../../../views/view_one_drive/services";
import type { ImportingItem } from "../../hooks/use_import_queue";
import type { ImportedFileResult } from "../../services";

export type FoldersBreadcrumb = { name: string; id: string | null }[];

export type SelectableDocumentKind = "file" | "folder";

export interface SelectedDocumentItem {
  id: string;
  kind: SelectableDocumentKind;
}

export type SelectDocumentsData =
  | GetFolderResponse
  | GoogleDriveListResponse
  | OneDriveListResponse;

export interface SelectDocumentsContextValue {
  view: View;
  setView: (view: View) => void;
  folderId: string | null;
  setFolderId: React.Dispatch<React.SetStateAction<string | null>>;
  folders: FoldersBreadcrumb;
  setFolders: React.Dispatch<React.SetStateAction<FoldersBreadcrumb>>;
  search: string;
  handleSearch: (value: string) => void;
  googleAccountId: string | undefined;
  setGoogleAccountId: (id: string | undefined) => void;
  microsoftAccountId: string | undefined;
  setMicrosoftAccountId: (id: string | undefined) => void;
  selectedItems: SelectedDocumentItem[];
  setSelectedItems: React.Dispatch<React.SetStateAction<SelectedDocumentItem[]>>;
  toggleItemSelection: (
    id: string,
    kind: SelectableDocumentKind,
    event: React.MouseEvent,
  ) => void;
  clearSelection: () => void;
  selectableRef: RefObject<HTMLDivElement | null>;
  handleDragSelection: (box: Box) => void;
  data: SelectDocumentsData | undefined;
  isPending: boolean;
  isError: boolean;
  targetFolderId: string;
  onImportSuccess?: (imported: ImportedFileResult[]) => void;
  onRequestClose: () => void;
  importingItems: ImportingItem[];
  startImport: (
    items: (SelectedDocumentItem & { name: string })[],
    params: {
      workspaceId: string;
      view: View;
      targetFolderId: string;
      googleAccountId?: string;
      microsoftAccountId?: string;
      onImportSuccess?: (imported: ImportedFileResult[]) => void;
    },
  ) => void;
}

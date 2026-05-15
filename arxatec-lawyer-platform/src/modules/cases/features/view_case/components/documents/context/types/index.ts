import type { Dispatch, RefObject, SetStateAction } from "react";
import type { FileType } from "@/types";
import type { GetFolderResponse } from "../../types";
import type { Conflict, UploadingFile } from "@/modules/documents/features/view_documents/hooks/use_upload_queue";
import type { View } from "@/modules/documents/features/view_documents/types";

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export type CaseSelectedItems = { id: string; type: FileType }[];

export interface CaseDocumentsContextValue {
  folderId: string;
  breadcrumb: BreadcrumbItem[];
  data: GetFolderResponse | undefined;
  isPending: boolean;
  isError: boolean;
  handleNavigate: (id: string, name: string) => void;
  handleBreadcrumbClick: (id: string, index: number) => void;
  refresh: () => void;
  selectableRef: RefObject<HTMLDivElement | null>;
  selectedItems: CaseSelectedItems;
  setSelectedItems: Dispatch<SetStateAction<CaseSelectedItems>>;
  search: string;
  handleSearch: (value: string) => void;
  type: FileType | undefined;
  handleTypeChange: (value: FileType | undefined) => void;
  format: string | undefined;
  handleFormatChange: (value: string | undefined) => void;

  // Upload queue — fuente única para EmptyState + ContextOptions del árbol de casos
  uploadFiles: (
    files: File[],
    module: View,
    folderId?: string,
    existingFilesData?: GetFolderResponse,
    forceReplaceFileId?: string,
  ) => Promise<void>;
  uploadingFiles: UploadingFile[];
  conflict: Conflict | null;
}

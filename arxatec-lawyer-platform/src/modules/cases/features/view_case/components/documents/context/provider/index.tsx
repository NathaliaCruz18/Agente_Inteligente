import { useState, useEffect, useRef, type ReactNode } from "react";
import { CaseDocumentsContext } from "../context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getFolder } from "../../services";
import type {
  BreadcrumbItem,
  CaseDocumentsContextValue,
  CaseSelectedItems,
} from "../types";
import { useCaseParams } from "@/modules/cases/hooks";
import type { FileType } from "@/types";
import { useUploadQueue } from "@/modules/documents/features/view_documents/hooks";

interface Props {
  children: ReactNode;
  initialFolderId: string;
}

export const CaseDocumentsProvider: React.FC<Props> = ({
  children,
  initialFolderId,
}) => {
  const { workspaceId } = useCaseParams();
  const { uploadFiles, uploadingFiles, conflict } = useUploadQueue();
  const [folderId, setFolderId] = useState<string>(initialFolderId);
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbItem[]>([
    { id: initialFolderId, name: "Mis documentos" },
  ]);
  const selectableRef = useRef<HTMLDivElement>(null);
  const [selectedItems, setSelectedItems] = useState<CaseSelectedItems>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<FileType | undefined>(undefined);
  const [format, setFormat] = useState<string | undefined>(undefined);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (initialFolderId) {
      setFolderId(initialFolderId);
      setBreadcrumb([{ id: initialFolderId, name: "Mis documentos" }]);
    }
  }, [initialFolderId]);

  const { data, isPending, isError } = useQuery({
    queryKey: ["case-documents", workspaceId, folderId, search, type, format],
    queryFn: () => getFolder(workspaceId!, folderId, search, type, format),
    enabled: !!folderId,
  });

  useEffect(() => {
    setSelectedItems([]);
  }, [folderId]);

  const handleSearch = (value: string) => {
    if (value === search) return;
    setSearch(value);
  };

  const handleTypeChange = (value: FileType | undefined) => {
    if (value === type) return;
    setType(value);
  };

  const handleFormatChange = (value: string | undefined) => {
    if (value === format) return;
    setFormat(value);
  };

  const handleNavigate = (id: string, name: string) => {
    setFolderId(id);
    setBreadcrumb((prev) => [...prev, { id, name }]);
  };

  const handleBreadcrumbClick = (id: string, index: number) => {
    setFolderId(id);
    setBreadcrumb((prev) => prev.slice(0, index + 1));
  };

  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["case-documents", workspaceId, folderId],
    });
  };

  const value: CaseDocumentsContextValue = {
    folderId,
    breadcrumb,
    data,
    isPending,
    isError,
    handleNavigate,
    handleBreadcrumbClick,
    refresh,
    selectableRef,
    selectedItems,
    setSelectedItems,
    search,
    handleSearch,
    type,
    handleTypeChange,
    format,
    handleFormatChange,
    uploadFiles,
    uploadingFiles,
    conflict,
  };

  return (
    <CaseDocumentsContext.Provider value={value}>
      {children}
    </CaseDocumentsContext.Provider>
  );
};

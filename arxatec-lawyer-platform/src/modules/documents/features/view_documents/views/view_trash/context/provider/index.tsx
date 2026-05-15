import { useState, useRef, type ReactNode, useEffect } from "react";
import { ViewTrashContext } from "../context";
import type {
  FoldersProps,
  SelectedItemsProps,
  ViewTrashContextValue,
  ViewInfoProps,
} from "../types";
import { VIEW_TRASH_CONSTANT } from "../constants";
import { useQuery } from "@tanstack/react-query";
import { getFolderArchived } from "../../../../services";
import type { FileType } from "@/types";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  children: ReactNode;
}

export const ViewTrashProvider: React.FC<Props> = ({ children }) => {
  const { module: currentModule, workspaceId } = useDocumentsParams();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<SelectedItemsProps>([]);
  const [viewInfo, setViewInfo] = useState<ViewInfoProps>(VIEW_TRASH_CONSTANT);
  const [type, setType] = useState<FileType | undefined>(undefined);
  const [folders, setFolders] = useState<FoldersProps>([
    {
      name: "Papelera",
      id: null,
    },
  ]);

  const selectableRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState<string>("");
  const [format, setFormat] = useState<string | undefined>(undefined);

  const { data, isPending, isError } = useQuery({
    queryKey: ["documents", "folder-id", folderId, search, type, format],
    queryFn: async () =>
      getFolderArchived(workspaceId!, folderId!, search, type, format),
  });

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

  useEffect(() => {
    setSelectedItems([]);
  }, [currentModule]);

  const value: ViewTrashContextValue = {
    folders,
    setFolders,
    selectedItems,
    setSelectedItems,
    folderId,
    setFolderId,
    selectableRef,
    viewInfo,
    setViewInfo,
    data,
    isPending,
    isError,
    search,
    handleSearch,
    type,
    handleTypeChange,
    format,
    handleFormatChange,
  };

  return (
    <ViewTrashContext.Provider value={value}>
      {children}
    </ViewTrashContext.Provider>
  );
};

import { useState, useRef, type ReactNode, useEffect, useMemo } from "react";
import { ViewFilesContext } from "../context";
import { VIEW, type View } from "../../../../types";
import type {
  FoldersProps,
  SelectedItemsProps,
  ViewFilesContextValue,
  ViewInfoProps,
} from "../types";
import { FOLDERS_CONSTANT, VIEW_INFO_CONSTANT } from "../constants";
import { useQuery } from "@tanstack/react-query";
import { getFolder } from "../../../../services";
import type { FileType } from "@/types";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useUploadQueue } from "../../../../hooks";

interface Props {
  children: ReactNode;
}

export const ViewFilesProvider: React.FC<Props> = ({ children }) => {
  const {
    module: urlModule,
    folderId: urlFolderId,
    workspaceId,
  } = useDocumentsParams();
  const { uploadFiles, uploadingFiles, conflict } = useUploadQueue();
  const [module, setModule] = useState<View>((urlModule as View) || VIEW.UNIT);
  const [folderId, setFolderId] = useState<string | null>(urlFolderId || null);
  const [selectedItems, setSelectedItems] = useState<SelectedItemsProps>([]);
  const [viewInfo, setViewInfo] = useState<ViewInfoProps>(VIEW_INFO_CONSTANT);
  const [type, setType] = useState<FileType | undefined>(undefined);
  const [folders, setFolders] = useState<FoldersProps>(
    FOLDERS_CONSTANT(module)
  );

  useEffect(() => {
    if (urlModule) setModule(urlModule as View);
    setFolderId(urlFolderId || null);
  }, [urlModule, urlFolderId]);

  const selectableRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState<string>("");
  const [format, setFormat] = useState<string | undefined>(undefined);

  const { data, isPending, isError } = useQuery({
    queryKey: [
      "documents",
      "folder-id",
      folderId,
      module,
      search,
      type,
      format,
    ],
    queryFn: async () =>
      getFolder(workspaceId!, module, folderId!, search, type, format),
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
  }, [urlModule]);

  const value: ViewFilesContextValue = useMemo(
    () => ({
      folders,
      setFolders,
      selectedItems,
      setSelectedItems,
      folderId,
      setFolderId,
      selectableRef,
      viewInfo,
      setViewInfo,
      module,
      setModule,
      data,
      isPending,
      isError,
      search,
      handleSearch,
      type,
      handleTypeChange,
      format,
      handleFormatChange,
      uploadFiles,
      uploadingFiles,
      conflict,
    }),
    [
      folders,
      selectedItems,
      folderId,
      viewInfo,
      module,
      data,
      isPending,
      isError,
      search,
      type,
      format,
      uploadFiles,
      uploadingFiles,
      conflict,
    ]
  );

  return (
    <ViewFilesContext.Provider value={value}>
      {children}
    </ViewFilesContext.Provider>
  );
};

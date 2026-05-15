import {
  useState,
  useRef,
  type ReactNode,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { ViewFilesContext } from "../context";
import { VIEW, type View } from "../../../../types";
import type {
  FoldersProps,
  SelectedItemsProps,
  ViewFilesContextValue,
} from "../types";
import { FOLDERS_CONSTANT } from "../constants";
import { useQuery } from "@tanstack/react-query";
import { listOneDriveFiles } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useSearchParams } from "react-router-dom";

interface Props {
  children: ReactNode;
}

export const ViewFilesProvider: React.FC<Props> = ({ children }) => {
  const {
    module: urlModule,
    folderId: urlFolderId,
    workspaceId,
  } = useDocumentsParams();

  const [searchParams] = useSearchParams();
  const microsoftAccountId = searchParams.get("account_id") || undefined;

  const [module, setModule] = useState<View>(
    (urlModule as View) || VIEW.ONE_DRIVE
  );
  const [folderId, setFolderId] = useState<string | null>(urlFolderId || null);
  const [selectedItems, setSelectedItems] = useState<SelectedItemsProps>([]);
  const [folders, setFolders] = useState<FoldersProps>(FOLDERS_CONSTANT());
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    if (urlModule) setModule(urlModule as View);
    setFolderId(urlFolderId || null);
  }, [urlModule, urlFolderId]);

  const selectableRef = useRef<HTMLDivElement>(null);

  const searchQuery = search.trim() || undefined;

  const handleSearch = useCallback((value: string) => {
    setSearch((prev) => (value === prev ? prev : value));
  }, []);

  const { data, isPending, isError } = useQuery({
    queryKey: [
      "one-drive-files",
      workspaceId,
      folderId,
      microsoftAccountId,
      searchQuery,
    ],
    queryFn: () =>
      listOneDriveFiles(
        workspaceId!,
        folderId,
        undefined,
        microsoftAccountId,
        searchQuery
      ),
    enabled: !!workspaceId,
  });

  useEffect(() => {
    setSelectedItems([]);
  }, [urlModule, urlFolderId]);

  const value: ViewFilesContextValue = useMemo(
    () => ({
      folders,
      setFolders,
      selectedItems,
      setSelectedItems,
      folderId,
      setFolderId,
      selectableRef,
      module,
      setModule,
      data,
      isPending,
      isError,
      microsoftAccountId,
      search,
      handleSearch,
    }),
    [
      folders,
      selectedItems,
      folderId,
      module,
      data,
      isPending,
      isError,
      microsoftAccountId,
      search,
      handleSearch,
    ]
  );

  return (
    <ViewFilesContext.Provider value={value}>
      {children}
    </ViewFilesContext.Provider>
  );
};

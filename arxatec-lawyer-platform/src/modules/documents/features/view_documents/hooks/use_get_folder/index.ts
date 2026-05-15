import { useQuery } from "@tanstack/react-query";
import { getFolder } from "../../services";
import { useState } from "react";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  module: string;
  folderId: string | null;
}
export const useGetFolder = ({ module, folderId }: Props) => {
  const [search, setSearch] = useState<string>("");
  const { workspaceId } = useDocumentsParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["documents", "folder-id", folderId, module, search],
    queryFn: async () => getFolder(workspaceId!, module, folderId, search),
  });

  const handleSearch = (value: string) => {
    if (value === search) return;
    setSearch(value);
  };

  return { data, isPending, isError, search, handleSearch };
};

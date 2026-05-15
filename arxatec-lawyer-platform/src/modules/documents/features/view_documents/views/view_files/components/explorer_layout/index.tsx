import { useEffect } from "react";
import { FilesExplorerPanel } from "..";
import { useViewFilesContext } from "../../context";
import type { View } from "../../../../types";
import { getModuleDisplayName } from "../../../../utilities";
import { useDocumentsParams } from "../../../../../../hooks";

interface Props {
  module: View;
}
export const ExplorerLayout: React.FC<Props> = ({ module }) => {
  const context = useViewFilesContext();
  const { folderId: urlFolderId } = useDocumentsParams();

  useEffect(() => {
    if (!context) return;
    const {
      setModule,
      setFolders,
      module: currentModule,
      folders: currentFolders,
      data,
    } = context;

    // Always sync module
    if (currentModule !== module) {
      setModule(module);
    }

    const isAtRoot = !urlFolderId;
    const rootFolderName = getModuleDisplayName(module);

    if (isAtRoot) {
      // Sync root breadcrumb (also update name when module changes)
      if (
        currentFolders.length !== 1 ||
        currentFolders[0].id !== null ||
        currentFolders[0].name !== rootFolderName
      ) {
        setFolders([
          {
            name: rootFolderName,
            id: null,
          },
        ]);
      }
    } else if (data?.folder) {
      // Sync folder breadcrumb
      const currentLastFolder = currentFolders[currentFolders.length - 1];

      if (currentLastFolder?.id !== data.folder.id) {
        setFolders([
          {
            name: rootFolderName,
            id: null,
          },
          {
            name: data.folder.name,
            id: data.folder.id,
          },
        ]);
      }
    }
  }, [module, urlFolderId, context, context?.data]);
  return <FilesExplorerPanel />;
};

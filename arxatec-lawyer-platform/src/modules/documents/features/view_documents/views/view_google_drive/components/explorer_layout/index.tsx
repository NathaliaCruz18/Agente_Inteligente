import { useEffect } from "react";
import { FilesExplorerPanel } from "..";
import { useViewFilesContext } from "../../context";
import type { View } from "../../../../types";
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
    } = context;

    if (currentModule !== module) {
      setModule(module);
    }

    const isAtRoot = !urlFolderId;

    if (isAtRoot) {
      if (
        currentFolders.length !== 1 ||
        currentFolders[0].id !== null ||
        currentFolders[0].name !== "Google Drive"
      ) {
        setFolders([{ name: "Google Drive", id: null }]);
      }
    }
  }, [module, urlFolderId, context]);

  return <FilesExplorerPanel />;
};

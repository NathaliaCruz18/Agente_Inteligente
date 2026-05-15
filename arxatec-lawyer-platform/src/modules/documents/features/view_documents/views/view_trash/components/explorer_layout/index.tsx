import { useEffect } from "react";
import { FilesExplorerPanel } from "..";
import { useViewTrashContext } from "../../context";
import type { View } from "../../../../types";

interface Props {
  module: View;
}
export const ExplorerLayout: React.FC<Props> = ({ module }) => {
  const { setFolderId } = useViewTrashContext();

  useEffect(() => {
    setFolderId(null);
  }, [module, setFolderId]);
  return (
    <div>
      <FilesExplorerPanel />
    </div>
  );
};

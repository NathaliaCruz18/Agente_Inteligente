import type { View } from "../../../types";
import { ExplorerLayout } from "../components";
import { ViewTrashProvider } from "../context/provider";

interface Props {
  module: View;
}
export const ViewTrash: React.FC<Props> = ({ module }) => {
  return (
    <ViewTrashProvider>
      <ExplorerLayout module={module} />
    </ViewTrashProvider>
  );
};

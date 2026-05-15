import type { View } from "../../../types";
import { ExplorerLayout } from "../components";
import { ViewFilesProvider } from "../context";

interface Props {
  module: View;
}
export const ViewFiles: React.FC<Props> = ({ module }) => {
  return (
    <ViewFilesProvider>
      <ExplorerLayout module={module} />
    </ViewFilesProvider>
  );
};

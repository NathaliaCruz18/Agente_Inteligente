import type { View } from "../../../types";
import { ExplorerLayout } from "../components";
import { ViewFilesProvider } from "../context";

interface Props {
  module: View;
}
export const ViewGoogleDrive: React.FC<Props> = ({ module }) => {
  return (
    <ViewFilesProvider>
      <ExplorerLayout module={module} />
    </ViewFilesProvider>
  );
};

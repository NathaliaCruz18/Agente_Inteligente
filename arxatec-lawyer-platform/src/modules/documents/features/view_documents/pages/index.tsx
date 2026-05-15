import { RenderView } from "../components";
import { VIEW, type View } from "../types";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const ViewDocumentsPage = () => {
  const { module } = useDocumentsParams();
  const currentView: View = (module as View) || VIEW.UNIT;

  return <RenderView view={currentView} />;
};

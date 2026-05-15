import { VIEW, type View } from "../../types";
import { ViewFiles, ViewTrash, ViewGoogleDrive, ViewOneDrive } from "../../views";

interface Props {
  view: View;
}

export const RenderView: React.FC<Props> = ({ view }) => {
  switch (view) {
    case VIEW.UNIT:
      return <ViewFiles module={VIEW.UNIT} />;
    case VIEW.CASES:
      return <ViewFiles module={VIEW.CASES} />;
    case VIEW.TASKS:
      return <ViewFiles module={VIEW.TASKS} />;
    case VIEW.ASSISTANT:
      return <ViewFiles module={VIEW.ASSISTANT} />;
    case VIEW.FINANCES:
      return <ViewFiles module={VIEW.FINANCES} />;
    case VIEW.TRASH:
      return <ViewTrash module={VIEW.TRASH} />;
    case VIEW.GOOGLE_DRIVE:
      return <ViewGoogleDrive module={VIEW.GOOGLE_DRIVE} />;
    case VIEW.ONE_DRIVE:
      return <ViewOneDrive module={VIEW.ONE_DRIVE} />;
    default:
      return <ViewFiles module={VIEW.UNIT} />;
  }
};

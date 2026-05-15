import { useParams } from "react-router-dom";
import { ROUTE_PARAM_NAMES } from "@/routes/routes";
import { slugToModule } from "@/modules/documents/features/view_documents/utilities";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
  [ROUTE_PARAM_NAMES.module]?: string;
  [ROUTE_PARAM_NAMES.folderId]?: string;
};

export const useDocumentsParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];
  const slug = params[ROUTE_PARAM_NAMES.module];
  const folder_id = params[ROUTE_PARAM_NAMES.folderId];

  const module = slug ? slugToModule(slug) ?? slug : undefined;

  return {
    workspaceId: workspace_id,
    module,
    folderId: folder_id,

    hasRequiredParams: !!workspace_id && !!module && !!folder_id,
  };
};

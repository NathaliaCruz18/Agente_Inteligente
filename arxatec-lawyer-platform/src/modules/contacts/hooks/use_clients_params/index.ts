import { matchPath, useLocation, useParams } from "react-router-dom";
import { ROUTES, ROUTE_PARAM_NAMES } from "@/routes/routes";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
  [ROUTE_PARAM_NAMES.tagId]?: string;
};

export const useClientsParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];
  const tag_id = params[ROUTE_PARAM_NAMES.tagId];
  const { pathname } = useLocation();

  const archivedMatch = matchPath(
    { path: ROUTES.Lawyer.ViewContactsArchived, end: true },
    pathname
  );

  return {
    workspaceId: workspace_id,
    tagId: tag_id,
    archivedOnly: archivedMatch !== null,
  };
};

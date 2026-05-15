import { matchPath, useLocation, useParams } from "react-router-dom";
import { ROUTES, ROUTE_PARAM_NAMES } from "@/routes/routes";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
  [ROUTE_PARAM_NAMES.caseId]?: string;
  [ROUTE_PARAM_NAMES.caseSection]?: string;
};

export const useCaseParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];
  const case_id = params[ROUTE_PARAM_NAMES.caseId];
  const case_section = params[ROUTE_PARAM_NAMES.caseSection];
  const { pathname } = useLocation();

  const archivedCasesOnly =
    matchPath(
      { path: ROUTES.Lawyer.ViewCasesArchived, end: true },
      pathname
    ) !== null;

  return {
    workspaceId: workspace_id,
    caseId: case_id,
    caseSection: case_section,

    hasRequiredParams: !!workspace_id && !!case_id,

    /** Lista de expedientes archivados (`/:workspace_id/casos/archivados`). */
    archivedCasesOnly,
  };
};

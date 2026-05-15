import { useParams } from "react-router-dom";
import { ROUTE_PARAM_NAMES } from "@/routes/routes";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
  [ROUTE_PARAM_NAMES.spaceId]?: string;
};

export const useTasksParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];
  const space_id = params[ROUTE_PARAM_NAMES.spaceId];

  return {
    workspaceId: workspace_id,
    spaceId: space_id,
    hasRequiredParams: !!workspace_id && !!space_id,
  };
};

import { useParams } from "react-router-dom";
import { ROUTE_PARAM_NAMES } from "@/routes/routes";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
};

export const useSettingsParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];

  return {
    workspaceId: workspace_id,
  };
};

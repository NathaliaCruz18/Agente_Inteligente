import { useParams } from "react-router-dom";
import { ROUTE_PARAM_NAMES } from "@/routes/routes";

type Params = {
  [ROUTE_PARAM_NAMES.workspaceId]?: string;
  [ROUTE_PARAM_NAMES.assistantId]?: string;
};

export const useAssistantParams = () => {
  const params = useParams<Params>();
  const workspace_id = params[ROUTE_PARAM_NAMES.workspaceId];
  const assistant_id = params[ROUTE_PARAM_NAMES.assistantId];

  return {
    workspaceId: workspace_id,
    assistantId: assistant_id,

    hasRequiredParams: !!workspace_id && !!assistant_id,
  };
};

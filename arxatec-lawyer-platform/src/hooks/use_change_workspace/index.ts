import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { RouteHelpers } from "@/routes/routes";
import { useWorkspace, useWorkspaceId } from "@/hooks";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import type { WorkspaceState } from "@/types";

export const useChangeWorkspace = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setWorkspace } = useWorkspace();
  const { workspaceId: currentWorkspaceId } = useWorkspaceId();

  const changeWorkspace = useCallback(
    (workspace: WorkspaceState) => {
      // Invalidar queries del workspace actual y de la lista de workspaces
      if (currentWorkspaceId) {
        queryClient.invalidateQueries({ queryKey: ["workspace", currentWorkspaceId] });
      }
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });

      // Actualizar el store
      setWorkspace?.(workspace);

      // Actualizar localStorage
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.WORKSPACE_AUTH,
        JSON.stringify(workspace)
      );

      // Navegar a la nueva ruta
      navigate(RouteHelpers.viewCases(workspace.id));
    },
    [navigate, queryClient, setWorkspace, currentWorkspaceId]
  );

  return { changeWorkspace };
};

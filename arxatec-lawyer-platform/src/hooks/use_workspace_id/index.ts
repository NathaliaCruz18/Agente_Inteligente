import { useParams } from "react-router-dom";
import { useWorkspaceStore } from "@/store";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import type { WorkspaceState } from "@/types";

export const useWorkspaceId = () => {
  const { workspace_id } = useParams<{ workspace_id?: string }>();

  const workspaceLocalStorage =
    typeof window !== "undefined"
      ? JSON.parse(
          window.localStorage.getItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH) ||
            "null"
        )
      : null;

  const workspaceStore = useWorkspaceStore((s) => s.workspace);

  // Si hay workspace en store o localStorage, usarlo
  const existingWorkspace: WorkspaceState | null =
    workspaceLocalStorage || workspaceStore || null;

  // Prioridad: params > store/localStorage
  const workspaceId = workspace_id || existingWorkspace?.id || null;

  return {
    workspaceId,
    isLoading: false,
    isError: false,
  };
};

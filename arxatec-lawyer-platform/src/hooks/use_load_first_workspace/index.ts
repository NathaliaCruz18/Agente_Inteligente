import { LOCAL_STORAGE_KEYS } from "@/constants";
import { getWorkspaces, createWorkspace } from "@/services";
import { useWorkspaceStore } from "@/store";
import type { WorkspaceState } from "@/types";
import { useMutation } from "@tanstack/react-query";

const DEFAULT_WORKSPACE_NAME = "Mi organización";

export const useLoadFirstWorkspace = () => {
  const setWorkspace = useWorkspaceStore((s) => s.setWorkspace);
  const { mutateAsync } = useMutation({
    mutationFn: (name: string) => createWorkspace(name),
  });

  const updateWorkspace = (workspaceState: WorkspaceState) => {
    setWorkspace(workspaceState);
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.WORKSPACE_AUTH,
      JSON.stringify(workspaceState)
    );
  };

  const loadFirstWorkspace = async (): Promise<string> => {
    try {
      // First verification: get existing workspaces
      const workspaces = await getWorkspaces();
      let firstWorkspace = workspaces?.[0];

      // If no workspace, try to create one
      if (!firstWorkspace) {
        try {
          await mutateAsync(DEFAULT_WORKSPACE_NAME);
        } catch (createError) {
          // If creation fails, check again to see if another call created it
          const workspacesAfterError = await getWorkspaces();
          firstWorkspace = workspacesAfterError?.[0];

          // If no workspace after error, throw original error
          if (!firstWorkspace) {
            throw createError;
          }
        }

        // Check again after creation to avoid duplicates
        // This handles the race condition where two calls
        // attempt to create a workspace simultaneously
        const workspacesAfterCreate = await getWorkspaces();
        firstWorkspace = workspacesAfterCreate?.[0];

        // If no workspace after trying to create, there is a problem
        if (!firstWorkspace) {
          throw new Error("No se pudo crear ni encontrar un workspace");
        }
      }

      const workspaceState: WorkspaceState = {
        id: firstWorkspace.id,
        name: firstWorkspace.name,
        avatar: firstWorkspace.avatar,
        rol: firstWorkspace.role,
      };

      updateWorkspace(workspaceState);

      return firstWorkspace.id;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error desconocido al cargar el workspace";
      throw new Error(`No se pudo cargar el workspace: ${errorMessage}`);
    }
  };

  return { loadFirstWorkspace };
};

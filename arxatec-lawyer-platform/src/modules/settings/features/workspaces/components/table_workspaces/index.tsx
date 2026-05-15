import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
} from "arxatec-ui";
import { LogOut, Plus, Settings, Trash2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getWorkspaces } from "@/services";
import { WORKSPACE_ROLES, type WorkspaceRole } from "@/types";
import { CreateWorkspaceDialog, ErrorState, LoadingState } from "../";
import { useEffect, useState } from "react";
import { RemoveWorkspaceDialog } from "../remove_workspace_dialog";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { useChangeWorkspace } from "@/hooks";
import { useRemoveMember } from "../../../members/hooks";
import { useUserStore, useWorkspaceStore } from "@/store";
import { toast } from "sonner";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export const TableWorkspaces = () => {
  const navigate = useNavigate();
  const [openCreateWorkspaceDialog, setOpenCreateWorkspaceDialog] =
    useState(false);
  const [openRemoveWorkspaceDialog, setOpenRemoveWorkspaceDialog] =
    useState(false);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const { changeWorkspace } = useChangeWorkspace();
  const { removeMemberAsync, isSuccess } = useRemoveMember();
  const { deleteWorkspace } = useWorkspaceStore();
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => getWorkspaces(),
    retry: false,
  });

  const navigateToWorkspace = (
    newWorkspaceId: string,
    name: string,
    avatar: string | null,
    rol: WorkspaceRole
  ) => {
    changeWorkspace({
      id: newWorkspaceId,
      name,
      avatar,
      rol,
    });
    navigate(RouteHelpers.viewSettingsWorkspace(newWorkspaceId));
  };

  const handleRemoveMember = async () => {
    toast.promise(removeMemberAsync({ memberId: user!.id }), {
      loading: "Saliendo de la organización...",
      success: "Saliste de la organización correctamente",
      error: "Error al salir de la organización",
    });
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
      deleteWorkspace();

      window.location.href = "/";
    }
  }, [isSuccess]);
  return (
    <div>
      <AsyncBoundary
        isLoading={isLoading}
        isError={isError}
        data={data ?? []}
        ErrorComponent={<ErrorState />}
        LoadingComponent={<LoadingState />}
      >
        {(workspaces) => (
          <div className="bg-card rounded-md overflow-hidden divide-y divide-border border">
            {workspaces.map((workspace) => (
              <div
                key={workspace.id}
                className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors"
              >
                <Avatar>
                  {workspace.avatar && <AvatarImage src={workspace.avatar} />}
                  <AvatarFallback>{workspace.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm text-foreground truncate">
                    {workspace.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {workspace.members}{" "}
                    {workspace.members === 1 ? "miembro" : "miembros"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {workspace.role === WORKSPACE_ROLES.OWNER && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        navigateToWorkspace(
                          workspace.id,
                          workspace.name,
                          workspace.avatar,
                          workspace.role
                        )
                      }
                    >
                      <Settings className="size-4" />
                      Configuración
                    </Button>
                  )}

                  {workspace.role !== WORKSPACE_ROLES.OWNER && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleRemoveMember}
                    >
                      <LogOut className="size-4" />
                      Salir
                    </Button>
                  )}
                  {workspace.role === WORKSPACE_ROLES.OWNER && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setWorkspaceId(workspace.id);
                        setOpenRemoveWorkspaceDialog(true);
                      }}
                    >
                      <Trash2 className="size-4" />
                      Eliminar
                    </Button>
                  )}
                </div>
              </div>
            ))}

            <button
              onClick={() => setOpenCreateWorkspaceDialog(true)}
              className="w-full flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors text-left"
            >
              <Plus className="size-4" />

              <div className="flex-1">
                <h3 className="text-sm text-foreground">
                  Crear nueva organización
                </h3>
                <p className="text-sm text-muted-foreground">
                  Crea un nuevo espacio de trabajo para tu próximo proyecto.
                </p>
              </div>
            </button>
          </div>
        )}
      </AsyncBoundary>

      <CreateWorkspaceDialog
        open={openCreateWorkspaceDialog}
        setOpen={setOpenCreateWorkspaceDialog}
      />
      <RemoveWorkspaceDialog
        open={openRemoveWorkspaceDialog}
        setOpen={setOpenRemoveWorkspaceDialog}
        workspaceId={workspaceId!}
      />
    </div>
  );
};

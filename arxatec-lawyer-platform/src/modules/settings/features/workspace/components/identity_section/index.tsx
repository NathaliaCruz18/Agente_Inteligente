import {
  AsyncBoundary,
  Button,
  Input,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { Save, UserX } from "lucide-react";
import { getWorkspace, updateWorkspace } from "../../services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSettingsParams } from "@/modules/settings/hooks";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { WorkspaceAvatar } from "../workspace_avatar";
import { useWorkspaceStore } from "@/store";
import { WORKSPACE_ROLES } from "@/types";

const ErrorState = () => {
  return (
    <StatusMessage
      title="Sucedio un error al obtener la información"
      description="Por favor, intenta de nuevo. Si el error persiste, por favor, contacta al soporte."
      icon={UserX}
    />
  );
};

const LoadingState = () => {
  return <Skeleton className="w-full h-96" />;
};

export const IdentitySection = () => {
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isAvatarRemoved, setIsAvatarRemoved] = useState(false);
  const workspace = useWorkspaceStore((s) => s.workspace);

  const { data, isPending, isError } = useQuery({
    queryKey: ["workspace", workspaceId],
    queryFn: () => getWorkspace(workspaceId!),
    enabled: !!workspaceId,
  });

  const onSuccess = async () => {
    await queryClient.refetchQueries({
      queryKey: ["workspace", workspaceId],
    });

    setIsAvatarRemoved(false);
  };

  const onError = () => toast.error("Error al actualizar la organización");

  const { mutateAsync, isPending: isUpdating } = useMutation({
    mutationFn: (data: FormData) => updateWorkspace(workspaceId!, data),
    onSuccess,
    onError,
  });

  const handleAvatarChange = (file: File | null) => {
    setAvatarFile(file);
    if (file === null && data?.avatar) {
      setIsAvatarRemoved(true);
    } else if (file !== null) {
      setIsAvatarRemoved(false);
    }
  };

  const onSubmit = () => {
    const formData = new FormData();

    if (name.trim()) {
      formData.append("name", name);
    }

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    } else if (isAvatarRemoved && data?.avatar) {
      formData.append("isNewAvatar", "true");
    }

    toast.promise(mutateAsync(formData), {
      loading: "Actualizando organización...",
      success: "Organización actualizada correctamente",
      error: "Error al actualizar la organización",
    });
  };

  useEffect(() => {
    if (data) {
      setName(data.name);
      if (!avatarFile && !isAvatarRemoved) {
        setIsAvatarRemoved(false);
      }
    }
  }, [data]);

  return (
    <AsyncBoundary
      isLoading={isPending}
      isError={isError}
      data={data}
      ErrorComponent={<ErrorState />}
      LoadingComponent={<LoadingState />}
    >
      {(data) => (
        <>
          <div className="bg-card rounded-md overflow-hidden divide-y divide-border border">
            <div className="p-4 flex items-center gap-4 justify-between">
              <h2 className="text-sm text-foreground">Avatar</h2>
              <WorkspaceAvatar
                workspaceName={data.name}
                defaultAvatar={data.avatar}
                avatarRemovedByUser={isAvatarRemoved}
                onAvatarChange={handleAvatarChange}
              />
            </div>
            <div className="p-4 flex items-center gap-4 justify-between">
              <h2 className="text-sm text-foreground">
                Nombre de la organización
              </h2>
              <Input
                type="text"
                placeholder="Nombre de la organización"
                className="w-full max-w-xs"
                size="sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={workspace?.rol !== WORKSPACE_ROLES.OWNER}
              />
            </div>
          </div>
          {workspace?.rol === WORKSPACE_ROLES.OWNER && (
            <div className="flex items-center justify-end">
              <Button
                size="sm"
                className="mt-4"
                onClick={onSubmit}
                disabled={isUpdating}
              >
                <Save className="size-4" />
                Guardar cambios
              </Button>
            </div>
          )}
        </>
      )}
    </AsyncBoundary>
  );
};

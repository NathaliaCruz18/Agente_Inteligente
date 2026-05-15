import { useSettingsParams } from "@/modules/settings/hooks";
import { type WorkspaceRole } from "@/types";
import { toast } from "sonner";
import { updateMemberRole } from "../../service";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateMemberRole = () => {
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    toast.success("Rol actualizado correctamente.");
  };

  const onError = (error: Error) => {
    toast.error("Error al actualizar rol", {
      description:
        error.message || "No se pudo actualizar el rol. Intenta de nuevo.",
    });
  };

  const { mutateAsync, isPending } = useMutation({
    mutationFn: ({
      memberId,
      role,
    }: {
      memberId: string;
      role: WorkspaceRole;
    }) => updateMemberRole(workspaceId!, memberId, role),
    onSuccess,
    onError,
  });

  return {
    updateMemberRoleAsync: mutateAsync,
    isPending,
  };
};

import { useSettingsParams } from "@/modules/settings/hooks";
import { toast } from "sonner";
import { removeMember } from "../../service";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useRemoveMember = () => {
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    toast.success("Miembro eliminado correctamente.");
  };

  const onError = (error: Error) => {
    toast.error("Error al eliminar miembro", {
      description:
        error.message || "No se pudo eliminar el miembro. Intenta de nuevo.",
    });
  };

  const { mutateAsync, isPending, isSuccess } = useMutation({
    mutationFn: ({ memberId }: { memberId: string }) =>
      removeMember(workspaceId!, memberId),
    onSuccess,
    onError,
  });

  return {
    removeMemberAsync: mutateAsync,
    isPending,
    isSuccess,
  };
};

import { useSettingsParams } from "@/modules/settings/hooks";
import { type WorkspaceRole } from "@/types";
import { toast } from "sonner";
import { inviteMember } from "../../service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isPlanCapacityError, PLAN_CAPACITY_REASON } from "@/constants";
import { useMigratePlanDialog } from "@/hooks";

export const useInviteMember = (email: string, role: WorkspaceRole) => {
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();
  const openMigratePlan = useMigratePlanDialog((s) => s.open);

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    queryClient.invalidateQueries({ queryKey: ["invitations", workspaceId] });
  };

  const onError = (error: Error) => {
    if (isPlanCapacityError(error)) {
      openMigratePlan(PLAN_CAPACITY_REASON.USERS);
      return;
    }
    toast.error("Error al enviar invitación", {
      description:
        error.message || "No se pudo enviar la invitación. Intenta de nuevo.",
    });
  };

  const { mutateAsync, isPending, isSuccess } = useMutation({
    mutationFn: () => inviteMember(workspaceId!, email, role),
    onSuccess,
    onError,
  });

  return {
    inviteMemberAsync: mutateAsync,
    isPending,
    isSuccess,
  };
};

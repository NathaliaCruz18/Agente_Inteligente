import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "arxatec-ui";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { getDocumentRoute } from "@/modules/documents/features/view_documents/utilities";
import { VIEW } from "@/modules/documents/features/view_documents/types";
import { useCloudAccounts } from "@/components/layout/documents/hooks";
import { useViewFilesContext } from "../../context/hooks";
import { disconnectOneDrive } from "../../services";

export const ConnectedOneDriveAccountBar = () => {
  const { workspaceId } = useDocumentsParams();
  const { microsoftAccountId } = useViewFilesContext();
  const { microsoftDriveAccount, isLoadingMicrosoftDriveAccount } =
    useCloudAccounts();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const resolvedAccount = useMemo(() => {
    if (!microsoftDriveAccount?.length) return undefined;
    if (microsoftAccountId) {
      return (
        microsoftDriveAccount.find(
          (a) => a.microsoft_account_id === microsoftAccountId
        ) ?? microsoftDriveAccount[0]
      );
    }
    return microsoftDriveAccount[0];
  }, [microsoftDriveAccount, microsoftAccountId]);

  const { mutate: disconnect, isPending } = useMutation({
    mutationFn: async () => {
      if (!workspaceId || !resolvedAccount?.microsoft_account_id) {
        throw new Error("No hay cuenta de OneDrive para desconectar.");
      }
      return disconnectOneDrive(
        workspaceId,
        resolvedAccount.microsoft_account_id
      );
    },
    onSuccess: () => {
      toast.success("Cuenta de OneDrive desconectada correctamente");
      if (!workspaceId) return;
      navigate(getDocumentRoute(workspaceId, VIEW.UNIT), { replace: true });
      queryClient.invalidateQueries({
        queryKey: ["microsoft-drive-account", workspaceId],
      });
      queryClient.invalidateQueries({ queryKey: ["one-drive-files"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "No se pudo desconectar OneDrive.");
    },
  });

  if (!workspaceId || isLoadingMicrosoftDriveAccount) return null;
  if (!resolvedAccount) return null;

  const emailLabel =
    resolvedAccount.email?.trim() || "Cuenta sin correo visible";

  return (
    <div className="bg-card pl-2 pr-1 py-1 rounded-md mt-2 mb-4 border border-border flex items-center justify-between gap-2">
      <p className="text-sm text-muted-foreground">
        Estás conectado como{" "}
        <span className="font-medium text-foreground">{emailLabel}</span>
      </p>
      <Button
        variant="ghost"
        className="w-fit shrink-0"
        size="sm"
        disabled={isPending}
        onClick={() => disconnect()}
      >
        <LogOut className="size-4" />
        Desconectar cuenta
      </Button>
    </div>
  );
};

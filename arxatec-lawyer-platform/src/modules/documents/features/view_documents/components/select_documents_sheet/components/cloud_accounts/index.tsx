import { useCloudAccounts } from "@/components/layout/documents/hooks";
import {
  connectGoogleDrive,
  connectMicrosoftDrive,
} from "@/components/layout/documents/services";
import {
  AsyncBoundary,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  GoogleDriveIcon,
  InfoTooltip,
  OneDriveIcon,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { cn } from "@/utilities";
import { VIEW } from "../../../../types";
import { Cloud, CloudOff, Plus } from "lucide-react";
import { useSelectDocumentsContext } from "../../context";

export const CloudAccounts = () => {
  const { workspaceId } = useDocumentsParams();
  const {
    view,
    setView,
    googleAccountId,
    setGoogleAccountId,
    microsoftAccountId,
    setMicrosoftAccountId,
  } = useSelectDocumentsContext();
  const {
    googleDriveAccount,
    isLoadingGoogleDriveAccount,
    isErrorGoogleDriveAccount,
    microsoftDriveAccount,
    isLoadingMicrosoftDriveAccount,
    isErrorMicrosoftDriveAccount,
  } = useCloudAccounts();

  const handleConnectGoogleDrive = async () => {
    if (!workspaceId) return;
    const url = await connectGoogleDrive(workspaceId);
    if (!url) return;
    window.location.assign(url);
  };

  const handleConnectMicrosoftDrive = async () => {
    if (!workspaceId) return;
    const url = await connectMicrosoftDrive(workspaceId);
    if (!url) return;
    window.location.assign(url);
  };

  return (
    <div className="p-2">
      <div className="flex items-center gap-2 justify-between mb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xs tracking-wide text-muted-foreground uppercase">
            Cuentas
          </h2>
          <InfoTooltip info="Puedes agregar cuentas de Google Drive y OneDrive para sincronizar tus documentos." />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" className="size-7">
              <Plus className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleConnectGoogleDrive}>
              <GoogleDriveIcon className="size-4" />
              Google Drive
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleConnectMicrosoftDrive}>
              <OneDriveIcon className="size-4" />
              OneDrive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AsyncBoundary
        isLoading={
          isLoadingGoogleDriveAccount || isLoadingMicrosoftDriveAccount
        }
        isError={isErrorGoogleDriveAccount || isErrorMicrosoftDriveAccount}
        data={[...(googleDriveAccount ?? []), ...(microsoftDriveAccount ?? [])]}
        LoadingComponent={<Skeleton className="w-full h-10" />}
        EmptyComponent={
          <StatusMessage
            title="No hay cuentas disponibles"
            description="Puedes crear una cuenta con el botón que se encuentra en la parte superior derecha."
            color="white"
            icon={Cloud}
            size="sm"
          />
        }
        ErrorComponent={
          <StatusMessage
            title="Error al obtener las cuentas en la nube"
            description="Intenta nuevamente, si el problema persiste, contacta con soporte."
            icon={CloudOff}
            size="sm"
          />
        }
      >
        {() => {
          return (
            <div>
              {googleDriveAccount?.map((account) => (
                <Button
                  key={account.id}
                  type="button"
                  size="sm"
                  variant={
                    view === VIEW.GOOGLE_DRIVE &&
                    googleAccountId === account.google_account_id
                      ? "secondary"
                      : "ghost"
                  }
                  className={cn(
                    "flex items-center w-full justify-start h-auto! py-2 gap-2",
                    account.google_account_id === "default" && "bg-primary/10",
                  )}
                  onClick={() => {
                    setView(VIEW.GOOGLE_DRIVE);
                    setGoogleAccountId(account.google_account_id);
                  }}
                >
                  <GoogleDriveIcon className="size-4" />
                  <div className="flex flex-col justify-center items-start w-full">
                    <h2 className="text-sm leading-4">Google Drive</h2>
                    <h3 className="text-sm text-muted-foreground">
                      {account.email}
                    </h3>
                  </div>
                </Button>
              ))}
              {microsoftDriveAccount?.map((account) => (
                <Button
                  key={account.id}
                  type="button"
                  size="sm"
                  variant={
                    view === VIEW.ONE_DRIVE &&
                    microsoftAccountId === account.microsoft_account_id
                      ? "secondary"
                      : "ghost"
                  }
                  className={cn(
                    "flex items-center w-full justify-start h-auto! py-2 gap-2",
                    account.microsoft_account_id === "default" &&
                      "bg-primary/10",
                  )}
                  onClick={() => {
                    setView(VIEW.ONE_DRIVE);
                    setMicrosoftAccountId(account.microsoft_account_id);
                  }}
                >
                  <OneDriveIcon className="size-4" />
                  <div className="flex flex-col justify-center items-start w-full">
                    <h2 className="text-sm leading-4">OneDrive</h2>
                    <h3 className="text-sm text-muted-foreground">
                      {account.email}
                    </h3>
                  </div>
                </Button>
              ))}
            </div>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};

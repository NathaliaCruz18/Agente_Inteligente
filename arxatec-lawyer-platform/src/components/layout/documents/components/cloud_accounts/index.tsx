import {
  InfoTooltip,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  OneDriveIcon,
  GoogleDriveIcon,
  DropdownMenuTrigger,
  AsyncBoundary,
  StatusMessage,
  Skeleton,
} from "arxatec-ui";
import { Cloud, CloudOff, Plus } from "lucide-react";
import { connectGoogleDrive, connectMicrosoftDrive } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useLocation, useNavigate } from "react-router-dom";
import { getDocumentRoute } from "@/modules/documents/features/view_documents/utilities";
import { VIEW } from "@/modules/documents/features/view_documents/types";
import { cn } from "@/utilities";
import { useCloudAccounts } from "../../hooks";

export const CloudAccounts = () => {
  const { workspaceId } = useDocumentsParams();
  const navigate = useNavigate();
  const location = useLocation();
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
      <div className="flex items-center gap-2 justify-between ">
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
                  size="sm"
                  variant={
                    location.search.includes(
                      `account_id=${account.google_account_id}`,
                    )
                      ? "secondary"
                      : "ghost"
                  }
                  className={cn(
                    "flex items-center w-full justify-start h-auto! py-2 gap-2",
                    account.google_account_id === "default" && "bg-primary/10",
                  )}
                  onClick={() => {
                    const route = getDocumentRoute(
                      workspaceId!,
                      VIEW.GOOGLE_DRIVE,
                    );
                    navigate(
                      `${route}?account_id=${account.google_account_id}`,
                    );
                  }}
                >
                  <GoogleDriveIcon className="size-4" />
                  <div className="flex flex-col justify-center items-start w-full">
                    <h2 className="text-sm leading-4 font-normal">
                      Google Drive
                    </h2>
                    <h3 className="text-sm text-muted-foreground font-normal">
                      {account.email}
                    </h3>
                  </div>
                </Button>
              ))}
              {microsoftDriveAccount?.map((account) => (
                <Button
                  key={account.id}
                  size="sm"
                  variant={
                    location.search.includes(
                      `account_id=${account.microsoft_account_id}`,
                    )
                      ? "secondary"
                      : "ghost"
                  }
                  className={cn(
                    "flex items-center w-full justify-start h-auto! py-2 gap-2",
                    account.microsoft_account_id === "default" &&
                      "bg-primary/10",
                  )}
                  onClick={() => {
                    const route = getDocumentRoute(
                      workspaceId!,
                      VIEW.ONE_DRIVE,
                    );
                    navigate(
                      `${route}?account_id=${account.microsoft_account_id}`,
                    );
                  }}
                >
                  <OneDriveIcon className="size-4" />
                  <div className="flex flex-col justify-center items-start w-full">
                    <h2 className="text-sm leading-4 font-normal">OneDrive</h2>
                    <h3 className="text-sm text-muted-foreground font-normal">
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

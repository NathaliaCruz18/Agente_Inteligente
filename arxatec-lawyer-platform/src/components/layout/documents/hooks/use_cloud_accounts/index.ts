import { useDocumentsParams } from "@/modules/documents/hooks";
import {
  getAccountGoogleDrive,
  getAccountMicrosoftDrive,
} from "../../services";
import { useQuery } from "@tanstack/react-query";

export const useCloudAccounts = () => {
  const { workspaceId } = useDocumentsParams();
  const {
    data: googleDriveAccount,
    isLoading: isLoadingGoogleDriveAccount,
    isError: isErrorGoogleDriveAccount,
  } = useQuery({
    queryKey: ["google-drive-account", workspaceId],
    queryFn: () => getAccountGoogleDrive(workspaceId!),
    enabled: !!workspaceId,
  });
  const {
    data: microsoftDriveAccount,
    isLoading: isLoadingMicrosoftDriveAccount,
    isError: isErrorMicrosoftDriveAccount,
  } = useQuery({
    queryKey: ["microsoft-drive-account", workspaceId],
    queryFn: () => getAccountMicrosoftDrive(workspaceId!),
    enabled: !!workspaceId,
  });

  return {
    isLoadingGoogleDriveAccount,
    isLoadingMicrosoftDriveAccount,
    isErrorGoogleDriveAccount,
    isErrorMicrosoftDriveAccount,
    googleDriveAccount,
    microsoftDriveAccount,
  };
};

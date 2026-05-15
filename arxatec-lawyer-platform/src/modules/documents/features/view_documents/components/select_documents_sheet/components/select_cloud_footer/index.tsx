import { useCloudAccounts } from "@/components/layout/documents/hooks";
import { Separator } from "arxatec-ui";
import { VIEW } from "../../../../types";
import { useSelectDocumentsContext } from "../../context";

export const SelectCloudFooter = () => {
  const { view, googleAccountId, microsoftAccountId } =
    useSelectDocumentsContext();
  const { googleDriveAccount, microsoftDriveAccount } = useCloudAccounts();

  const googleEmail =
    view === VIEW.GOOGLE_DRIVE && googleAccountId
      ? googleDriveAccount?.find((a) => a.google_account_id === googleAccountId)
          ?.email
      : undefined;

  const microsoftEmail =
    view === VIEW.ONE_DRIVE && microsoftAccountId
      ? microsoftDriveAccount?.find(
          (a) => a.microsoft_account_id === microsoftAccountId
        )?.email
      : undefined;

  const label =
    googleEmail != null
      ? `Google Drive: ${googleEmail}`
      : microsoftEmail != null
      ? `OneDrive: ${microsoftEmail}`
      : null;

  if (!label) {
    return null;
  }

  return (
    <>
      <Separator />
      <div className="flex items-center px-4 py-2 bg-sidebar">
        <span className="truncate text-xs text-muted-foreground">{label}</span>
      </div>
    </>
  );
};

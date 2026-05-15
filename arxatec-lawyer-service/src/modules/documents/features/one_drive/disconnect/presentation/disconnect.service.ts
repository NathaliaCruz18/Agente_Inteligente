import { deleteOneDriveCredentialsForUserWorkspace } from '../../shared/data/one_drive.repository';

export async function disconnectOneDriveService(
  userId: string,
  workspaceId: string,
  microsoftAccountId?: string,
): Promise<number> {
  return deleteOneDriveCredentialsForUserWorkspace(userId, workspaceId, microsoftAccountId);
}

import { deleteGoogleDriveCredentialsForUserWorkspace } from '../../shared/data/google_drive.repository';

export async function disconnectGoogleDriveService(
  userId: string,
  workspaceId: string,
  googleAccountId?: string,
): Promise<number> {
  return deleteGoogleDriveCredentialsForUserWorkspace(userId, workspaceId, googleAccountId);
}

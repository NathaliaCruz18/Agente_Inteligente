import { findGoogleDriveAccountsByUserAndWorkspace } from '../data/get_list.repository';
import type { GoogleDriveConnectedAccount } from '../domain/get_list.dto';

export async function getListGoogleDriveAccountsService(
  userId: string,
  workspaceId: string,
): Promise<GoogleDriveConnectedAccount[]> {
  return findGoogleDriveAccountsByUserAndWorkspace(userId, workspaceId);
}

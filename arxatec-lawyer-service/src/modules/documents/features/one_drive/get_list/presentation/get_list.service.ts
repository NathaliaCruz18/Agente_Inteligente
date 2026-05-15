import { findOneDriveAccountsByUserAndWorkspace } from '../data/get_list.repository';
import type { OneDriveConnectedAccount } from '../domain/get_list.dto';

export async function getListOneDriveAccountsService(
  userId: string,
  workspaceId: string,
): Promise<OneDriveConnectedAccount[]> {
  return findOneDriveAccountsByUserAndWorkspace(userId, workspaceId);
}

import prisma from '../../../../../../config/prisma_client';
import type { OneDriveConnectedAccount } from '../domain/get_list.dto';

export async function findOneDriveAccountsByUserAndWorkspace(
  userId: string,
  workspaceId: string,
): Promise<OneDriveConnectedAccount[]> {
  return prisma.user_one_drive_credentials.findMany({
    where: { user_id: userId, workspace_id: workspaceId },
    select: {
      id: true,
      microsoft_account_id: true,
      email: true,
      created_at: true,
      updated_at: true,
    },
    orderBy: { created_at: 'asc' },
  });
}

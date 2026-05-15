import prisma from '../../../../../../config/prisma_client';
import type { GoogleDriveConnectedAccount } from '../domain/get_list.dto';

export async function findGoogleDriveAccountsByUserAndWorkspace(
  userId: string,
  workspaceId: string,
): Promise<GoogleDriveConnectedAccount[]> {
  return prisma.user_google_drive_credentials.findMany({
    where: { user_id: userId, workspace_id: workspaceId },
    select: {
      id: true,
      google_account_id: true,
      email: true,
      created_at: true,
      updated_at: true,
    },
    orderBy: { created_at: 'asc' },
  });
}

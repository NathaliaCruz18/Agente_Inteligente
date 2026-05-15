import prisma from '../../../../../../config/prisma_client';

export interface OneDriveCredentialRow {
  id: string;
  microsoft_account_id: string;
  refresh_token: string;
  access_token: string | null;
  token_expiry: Date | null;
}

export async function findOneDriveCredentialForUserWorkspace(
  userId: string,
  workspaceId: string,
  microsoftAccountId?: string,
): Promise<OneDriveCredentialRow | null> {
  if (microsoftAccountId) {
    return prisma.user_one_drive_credentials.findFirst({
      where: { user_id: userId, workspace_id: workspaceId, microsoft_account_id: microsoftAccountId },
      select: {
        id: true,
        microsoft_account_id: true,
        refresh_token: true,
        access_token: true,
        token_expiry: true,
      },
    });
  }

  return prisma.user_one_drive_credentials.findFirst({
    where: { user_id: userId, workspace_id: workspaceId },
    select: {
      id: true,
      microsoft_account_id: true,
      refresh_token: true,
      access_token: true,
      token_expiry: true,
    },
    orderBy: { created_at: 'asc' },
  });
}

export async function updateOneDriveCredentialAccessToken(
  credentialId: string,
  accessToken: string,
  tokenExpiry: Date | null,
): Promise<void> {
  await prisma.user_one_drive_credentials.update({
    where: { id: credentialId },
    data: { access_token: accessToken, token_expiry: tokenExpiry },
  });
}

export async function deleteOneDriveCredentialsForUserWorkspace(
  userId: string,
  workspaceId: string,
  microsoftAccountId?: string,
): Promise<number> {
  const result = await prisma.user_one_drive_credentials.deleteMany({
    where: {
      user_id: userId,
      workspace_id: workspaceId,
      ...(microsoftAccountId ? { microsoft_account_id: microsoftAccountId } : {}),
    },
  });
  return result.count;
}

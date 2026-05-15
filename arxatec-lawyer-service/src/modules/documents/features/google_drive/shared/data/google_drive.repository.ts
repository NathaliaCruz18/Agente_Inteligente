import prisma from '../../../../../../config/prisma_client';

export interface GoogleDriveCredentialRow {
  id: string;
  google_account_id: string;
  refresh_token: string;
  access_token: string | null;
  token_expiry: Date | null;
}

export async function findGoogleDriveCredentialForUserWorkspace(
  userId: string,
  workspaceId: string,
  googleAccountId?: string,
): Promise<GoogleDriveCredentialRow | null> {
  if (googleAccountId) {
    return prisma.user_google_drive_credentials.findFirst({
      where: { user_id: userId, workspace_id: workspaceId, google_account_id: googleAccountId },
      select: {
        id: true,
        google_account_id: true,
        refresh_token: true,
        access_token: true,
        token_expiry: true,
      },
    });
  }

  return prisma.user_google_drive_credentials.findFirst({
    where: { user_id: userId, workspace_id: workspaceId },
    select: {
      id: true,
      google_account_id: true,
      refresh_token: true,
      access_token: true,
      token_expiry: true,
    },
    orderBy: { created_at: 'asc' },
  });
}

export async function updateGoogleDriveCredentialAccessToken(
  credentialId: string,
  accessToken: string,
  tokenExpiry: Date | null,
): Promise<void> {
  await prisma.user_google_drive_credentials.update({
    where: { id: credentialId },
    data: { access_token: accessToken, token_expiry: tokenExpiry },
  });
}

export async function deleteGoogleDriveCredentialsForUserWorkspace(
  userId: string,
  workspaceId: string,
  googleAccountId?: string,
): Promise<number> {
  const result = await prisma.user_google_drive_credentials.deleteMany({
    where: {
      user_id: userId,
      workspace_id: workspaceId,
      ...(googleAccountId ? { google_account_id: googleAccountId } : {}),
    },
  });
  return result.count;
}

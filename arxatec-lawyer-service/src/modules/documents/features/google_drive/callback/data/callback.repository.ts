import prisma from '../../../../../../config/prisma_client';

export async function assertUserExistsForGoogleDrive(userId: string): Promise<void> {
  await prisma.users.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true },
  });
}

export async function findWorkspaceMembershipForUser(
  userId: string,
  workspaceId: string,
): Promise<{ id: string } | null> {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
    select: { id: true },
  });
}

export async function findGoogleDriveCredentialByUserWorkspaceAndAccount(
  userId: string,
  workspaceId: string,
  googleAccountId: string,
) {
  return prisma.user_google_drive_credentials.findUnique({
    where: {
      user_id_workspace_id_google_account_id: {
        user_id: userId,
        workspace_id: workspaceId,
        google_account_id: googleAccountId,
      },
    },
  });
}

export async function upsertGoogleDriveCredential(input: {
  userId: string;
  workspaceId: string;
  googleAccountId: string;
  emailCreate: string | null;
  refreshToken: string;
  accessToken: string | null;
  tokenExpiry: Date | null;
  oauthRefreshToken?: string;
  emailUpdate?: string;
}): Promise<void> {
  const {
    userId,
    workspaceId,
    googleAccountId,
    emailCreate,
    refreshToken,
    accessToken,
    tokenExpiry,
    oauthRefreshToken,
    emailUpdate,
  } = input;

  await prisma.user_google_drive_credentials.upsert({
    where: {
      user_id_workspace_id_google_account_id: {
        user_id: userId,
        workspace_id: workspaceId,
        google_account_id: googleAccountId,
      },
    },
    create: {
      user_id: userId,
      workspace_id: workspaceId,
      google_account_id: googleAccountId,
      email: emailCreate,
      refresh_token: refreshToken,
      access_token: accessToken,
      token_expiry: tokenExpiry,
    },
    update: {
      ...(oauthRefreshToken ? { refresh_token: oauthRefreshToken } : {}),
      access_token: accessToken,
      token_expiry: tokenExpiry,
      ...(emailUpdate !== undefined ? { email: emailUpdate } : {}),
    },
  });
}

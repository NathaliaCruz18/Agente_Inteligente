import prisma from '../../../../../../config/prisma_client';

export async function assertUserExistsForOneDrive(userId: string): Promise<void> {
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

export async function findOneDriveCredentialByUserWorkspaceAndAccount(
  userId: string,
  workspaceId: string,
  microsoftAccountId: string,
) {
  return prisma.user_one_drive_credentials.findUnique({
    where: {
      user_id_workspace_id_microsoft_account_id: {
        user_id: userId,
        workspace_id: workspaceId,
        microsoft_account_id: microsoftAccountId,
      },
    },
  });
}

export async function upsertOneDriveCredential(input: {
  userId: string;
  workspaceId: string;
  microsoftAccountId: string;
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
    microsoftAccountId,
    emailCreate,
    refreshToken,
    accessToken,
    tokenExpiry,
    oauthRefreshToken,
    emailUpdate,
  } = input;

  await prisma.user_one_drive_credentials.upsert({
    where: {
      user_id_workspace_id_microsoft_account_id: {
        user_id: userId,
        workspace_id: workspaceId,
        microsoft_account_id: microsoftAccountId,
      },
    },
    create: {
      user_id: userId,
      workspace_id: workspaceId,
      microsoft_account_id: microsoftAccountId,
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

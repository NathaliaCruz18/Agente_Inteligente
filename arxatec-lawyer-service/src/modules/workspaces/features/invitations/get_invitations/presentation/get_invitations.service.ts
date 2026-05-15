import { getWorkspaceInvitations } from '../data/get_invitations.repository';

export async function getInvitationsService(workspaceId: string) {
  const invitations = await getWorkspaceInvitations(workspaceId);

  return invitations.map((invitation) => ({
    id: invitation.id,
    workspace_id: invitation.workspace_id,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    expires_at: invitation.expires_at,
    created_at: invitation.created_at,
    updated_at: invitation.updated_at,
    inviter: {
      id: invitation.inviter.user.id,
      first_name: invitation.inviter.user.first_name,
      last_name: invitation.inviter.user.last_name,
      email: invitation.inviter.user.email,
      profile_image: invitation.inviter.user.profile_image,
    },
  }));
}

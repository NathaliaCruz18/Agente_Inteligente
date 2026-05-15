import { getMyInvitationsRepository } from '../data/get_my_invitations.repository';

export async function getMyInvitationsService(email: string) {
  const invitations = await getMyInvitationsRepository(email);

  return invitations.map((invitation) => ({
    id: invitation.id,
    workspace: {
      id: invitation.workspace.id,
      public_id: invitation.workspace.public_id,
      name: invitation.workspace.name,
      avatar: invitation.workspace.avatar,
    },
    role: invitation.role,
    status: invitation.status,
    expires_at: invitation.expires_at,
    created_at: invitation.created_at,
    inviter: {
      first_name: invitation.inviter.user.first_name,
      last_name: invitation.inviter.user.last_name,
      email: invitation.inviter.user.email,
    },
  }));
}

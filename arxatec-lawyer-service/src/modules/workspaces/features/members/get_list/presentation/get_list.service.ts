import type { GetListQuery } from '../domain/get_list.schema';
import { getWorkspaceMembers } from '../data/get_list.repository';

export async function getListService(workspaceId: string, query: GetListQuery = {}) {
  const members = await getWorkspaceMembers(workspaceId, query.search);

  return members.map((member) => ({
    id: member.id,
    user_id: member.user_id,
    role: member.role,
    created_at: member.created_at,
    updated_at: member.updated_at,
    user: {
      id: member.user.user.id,
      first_name: member.user.user.first_name,
      last_name: member.user.user.last_name,
      email: member.user.user.email,
      profile_image: member.user.user.profile_image,
    },
  }));
}

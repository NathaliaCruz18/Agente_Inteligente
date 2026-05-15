import { WORKSPACE_ROLES } from '../../../../../../types';
import { findWorkspaces } from '../data/get_list.repository';
import { GetListRequest, GetListResponse } from '../domain/get_list.payload';

export async function getListService(
  userId: string,
  query: GetListRequest,
): Promise<GetListResponse> {
  const filters = {
    search: query.search,
  };

  const rows = await findWorkspaces(userId, filters);

  const workspaces = rows.map(
    ({ public_id, name, avatar, created_at, updated_at, members, _count }) => ({
      id: public_id,
      name,
      avatar,
      created_at,
      updated_at,
      role: members[0]?.role || WORKSPACE_ROLES.MEMBER,
      members: _count.members,
    }),
  );

  return workspaces;
}

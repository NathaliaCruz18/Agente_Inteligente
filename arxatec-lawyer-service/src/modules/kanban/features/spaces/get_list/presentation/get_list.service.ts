import { Pagination } from '../../../../../../utils';
import { countByWorkspace, findManyByWorkspace } from '../data/get_list.repository';
import type { GetListRequest, GetListResponse } from '../domain/get_list.payload';

export async function getListService(
  workspaceId: string,
  query: GetListRequest,
): Promise<GetListResponse> {
  const { page, limit, skip } = Pagination.getPaginationParams(query);

  let take: number | undefined = limit;
  if (query.all === 'true') take = undefined;

  const [total, spacesList] = await Promise.all([
    countByWorkspace(workspaceId, query.search),
    findManyByWorkspace(workspaceId, skip, take, query.search),
  ]);

  const spaces = spacesList.map((space) => ({
    id: space.id,
    name: space.name,
    icon: space.icon,
    created_at: space.created_at,
    updated_at: space.updated_at,
  }));

  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  return { spaces, pagination };
}

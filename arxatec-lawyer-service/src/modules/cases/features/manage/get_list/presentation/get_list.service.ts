import { Pagination } from '../../../../../../utils';
import { countCases, findCases } from '../data/get_list.repository';
import { GetListRequest, GetListResponse } from '../domain/get_list.payload';
import { mapCaseCreator } from '../../shared/map_case_creator';

export async function getListService(
  workspaceId: string,
  query: GetListRequest,
): Promise<GetListResponse> {
  const { page, limit, skip } = Pagination.getPaginationParams(query);

  const filters = {
    search: query.search,
    category: query.category,
    status: query.status,
    urgency: query.urgency,
    contact_id: query.contact_id,
    archivedOnly: query.archived === 'true',
  };

  const [total, rows] = await Promise.all([
    countCases(workspaceId, filters),
    findCases(workspaceId, skip, limit, filters),
  ]);

  const cases = rows.map(
    ({
      id,
      title,
      status,
      category,
      created_at,
      created_by_user_id,
      contact_id,
      description,
      urgency,
      reference_code,
      created_by,
    }) => ({
      id,
      title,
      status,
      category,
      reference_code,
      archived: filters.archivedOnly === true,
      is_public: false,
      created_at,
      lawyer_id: created_by_user_id ?? '',
      client_id: null,
      contact_id,
      description,
      urgency,
      creator: mapCaseCreator(created_by?.user),
    }),
  );

  const pagination = Pagination.buildPaginationMeta(total, page, limit);
  return { cases, pagination };
}

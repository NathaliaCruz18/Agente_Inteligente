import { Pagination } from '../../../../../../utils';
import {
  contactTagExistsInWorkspace,
  countByWorkspace,
  findManyByWorkspace,
} from '../data/get_list.repository';
import type { GetListRequest, GetListResponse } from '../domain/get_list.payload';
import { Contact } from '../../../../../../types';

export async function getListService(
  workspaceId: string,
  query: GetListRequest,
): Promise<GetListResponse> {
  const { page, limit, skip } = Pagination.getPaginationParams(query);

  const archivedOnly = query.archived === 'true';

  if (query.tag_id) {
    const tagInWorkspace = await contactTagExistsInWorkspace(workspaceId, query.tag_id);
    if (!tagInWorkspace) {
      return {
        contacts: [],
        pagination: Pagination.buildPaginationMeta(0, page, limit),
      };
    }
  }

  let take: number | undefined = limit;
  if (query.all === 'true') take = undefined;

  const [total, contactsList] = await Promise.all([
    countByWorkspace(workspaceId, query.search, query.tag_id, archivedOnly),
    findManyByWorkspace(workspaceId, skip, take, query.search, query.tag_id, archivedOnly),
  ]);

  const contacts: Contact[] = contactsList.map((contact) => ({
    id: contact.id,
    full_name: contact.full_name,
    phone: contact.phone,
    dni: contact.dni,
    email: contact.email,
    profile_image: contact.profile_image,
    tags: contact.tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
  }));

  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  return { contacts, pagination };
}

import { toUserTimezoneISO } from '../../../../../../utils/date';
import { findConversations, findTimezoneByUserId } from '../data/get_list.repository';
import { GetListRequest, GetListResponse, ConversationListItem } from '../domain/get_list.payload';

export async function getListService(
  workspaceId: string,
  query: GetListRequest,
  userId: string,
): Promise<GetListResponse> {
  const filters = { search: query.search };

  const [rows, prefs] = await Promise.all([
    findConversations(workspaceId, filters),
    findTimezoneByUserId(userId),
  ]);

  const tz = prefs?.timezone ?? undefined;

  const conversations: ConversationListItem[] = rows.map(
    ({ id, title, is_draft, folder_id, created_at, updated_at }) => ({
      id,
      title,
      is_draft,
      folder_id,
      created_at: toUserTimezoneISO(created_at, tz),
      updated_at: toUserTimezoneISO(updated_at, tz),
    }),
  );

  return conversations;
}

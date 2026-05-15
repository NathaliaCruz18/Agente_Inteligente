import { toUserTimezoneISO } from '../../../../../../utils/date';
import { searchConversationsByContent, findTimezoneByUserId } from '../data/search.repository';
import type { SearchRequest, SearchResponse, SearchResultItem, SearchMatchItem } from '../domain/search.payload';

export async function searchService(
  workspaceId: string,
  body: SearchRequest,
  userId: string,
): Promise<SearchResponse> {
  const [rows, prefs] = await Promise.all([
    searchConversationsByContent(workspaceId, body.query),
    findTimezoneByUserId(userId),
  ]);

  const tz = prefs?.timezone ?? undefined;

  const grouped = new Map<string, SearchResultItem>();

  for (const row of rows) {
    let entry = grouped.get(row.conversation_id);

    if (!entry) {
      entry = {
        conversation_id: row.conversation_id,
        title: row.title,
        updated_at: toUserTimezoneISO(row.updated_at, tz),
        matches: [],
      };
      grouped.set(row.conversation_id, entry);
    }

    const match: SearchMatchItem = {
      message_id: row.message_id,
      content: row.content,
      role: row.role,
      created_at: row.message_created_at,
    };

    entry.matches.push(match);
  }

  return Array.from(grouped.values());
}

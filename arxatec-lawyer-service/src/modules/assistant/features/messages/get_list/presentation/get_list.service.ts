import { toUserTimezoneISO } from '../../../../../../utils/date';
import {
  getAssistantMessages,
  findConversationById,
  findTimezoneByUserId,
} from '../data/get_list.repository';
import type { GetListResponse } from '../domain/get_list.payload';
import { AppError } from '../../../../../../utils';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function getListService(
  conversationId: string,
  workspaceId: string,
  userId: string,
): Promise<GetListResponse> {
  const [conversation, prefs] = await Promise.all([
    findConversationById(conversationId, workspaceId),
    findTimezoneByUserId(userId),
  ]);

  if (!conversation) {
    throw new AppError(ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const messages = await getAssistantMessages(conversationId);
  const tz = prefs?.timezone ?? undefined;

  return messages.map((msg) => ({
    ...msg,
    created_at: toUserTimezoneISO(msg.created_at, tz),
    message_files: msg.message_files?.map((f) => ({
      ...f,
      added_at: toUserTimezoneISO(f.added_at, tz),
    })),
    message_references: msg.message_references?.map((r) => ({
      id: r.id,
      sort_order: r.sort_order,
      file_key: r.file_key,
      title_reference: r.title_reference,
      created_at: toUserTimezoneISO(r.created_at, tz),
    })),
  }));
}

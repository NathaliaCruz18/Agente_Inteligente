import { toUserTimezoneISO } from '../../../../../../utils/date';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, ASSISTANT_MESSAGES } from '../../../../../../constants';
import { findConversationById, findTimezoneByUserId } from '../data/get.repository';
import type { GetResponse } from '../domain/get.payload';

export async function getService(
  conversationId: string,
  workspaceId: string,
  userId: string,
): Promise<GetResponse> {
  const [conversation, prefs] = await Promise.all([
    findConversationById(workspaceId, conversationId),
    findTimezoneByUserId(userId),
  ]);

  if (!conversation) {
    throw new AppError(ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const tz = prefs?.timezone ?? undefined;

  return {
    id: conversation.id,
    title: conversation.title,
    is_draft: conversation.is_draft,
    folder_id: conversation.folder_id,
    created_at: toUserTimezoneISO(conversation.created_at, tz),
    updated_at: toUserTimezoneISO(conversation.updated_at, tz),
  };
}

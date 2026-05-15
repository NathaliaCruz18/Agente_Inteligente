import { resolveAssistantFolderForConversation } from '../../../messages/create/data/conversation.repository';

export async function ensureFolderService(conversationId: string, workspaceId: string) {
  const folder = await resolveAssistantFolderForConversation(conversationId, workspaceId);
  return { folder_id: folder.id };
}

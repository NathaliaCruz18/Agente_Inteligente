import { UpdateRequest } from '../domain/update.payload';
import { AppError } from '../../../../../../utils';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
  findAssistantFolderByName,
  getConversationById,
  updateConversation,
  updateFolderName,
} from '../data/update.repository';

export async function updateService(id: string, request: UpdateRequest, workspaceId: string) {
  const conversation = await getConversationById(id, workspaceId);

  if (!conversation)
    throw new AppError(ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  const oldFolderName =
    request.title != null ? `${conversation.title ?? 'Conversación'} - ${id}` : null;
  const folder =
    oldFolderName != null ? await findAssistantFolderByName(workspaceId, oldFolderName) : null;

  await updateConversation(id, request);

  if (request.title != null && folder != null) {
    const newFolderName = `${request.title} - ${id}`;
    await updateFolderName(folder.id, newFolderName);
  }
}
